/** One controller for the app's shared modal and compact settings sheet.
 * Dialog content remains owned by each existing screen. No app data is stored here.
 */
export function createPanels({ hideMenu, pauseUndo, resumeUndo, syncBanner }) {
  const byId = id => document.getElementById(id);
  const modal = byId("modal-backdrop"), panel = byId("modal-panel");
  const menu = byId("header-dropdown"), trigger = byId("header-menu-btn");
  const settings = byId("settings-sheet"), dismiss = byId("settings-close");
  const compact = matchMedia("(max-width: 639px)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const notifications = [byId("timer-announcement"), byId("toast")].filter(Boolean);
  const menuSlot = document.createComment("settings");
  menu.before(menuSlot);
  let submit, previous;
  const canFocus = node => node && node.isConnected && node !== document.body &&
    !node.matches(":disabled") && !node.closest("[inert]") &&
    node.getClientRects().length && getComputedStyle(node).visibility === "visible";
  const stops = root => [...root.querySelectorAll("button,a[href],input,textarea,select,summary,[tabindex]")]
    .filter(el => el.tabIndex >= 0 && canFocus(el));

  // Desktop scrollbars can occupy a stable gutter even for top-layer elements.
  function fit(layer) {
    if (layer) layer.style.setProperty("--sheet-width", document.body.clientWidth + "px");
  }
  function show(layer) {
    fit(layer);
    pauseUndo();
    // Otherwise top-layer inerting hides validation messages and timer milestones.
    layer.prepend(...notifications);
    layer.inert = false;
    layer.classList.remove("hidden");
    if (typeof layer.showModal === "function") layer.showModal();
    else {
      layer.setAttribute("open", "");
      layer.setAttribute("role", "dialog");
      layer.classList.add("legacy");
      layer._blocked = [...layer.parentElement.children].filter(el => el !== layer && !el.inert);
      layer._blocked.forEach(el => { el.inert = true; });
    }
  }
  function hide(layer) {
    layer.inert = true;
    if (layer.open && typeof layer.close === "function") layer.close();
    else {
      layer.removeAttribute("open");
      layer._blocked?.forEach(el => { el.inert = false; });
      layer._blocked = null;
    }
    layer.classList.add("hidden");
    modal.after(...notifications);
    resumeUndo();
    syncBanner();
  }
  function open(html, onEnter = null, origin = null) {
    const fresh = modal.inert;
    if (fresh) {
      const source = origin || document.activeElement;
      previous = canFocus(source) && !menu.contains(source) ? source : trigger;
      hideMenu();
    }
    submit = onEnter;
    panel.innerHTML = html;
    panel.scrollTop = 0;
    modal.setAttribute("aria-labelledby", "modal-title");
    if (fresh) show(modal);
    const list = stops(panel);
    const input = list.find(el => el.matches("input:not([type=radio],[type=checkbox]),textarea"));
    (input || list[0] || panel).focus();
    // The random-task picker fills an empty shell immediately after opening.
    if (!html) queueMicrotask(() => {
      if (!modal.inert && document.activeElement === panel) stops(panel)[0]?.focus();
    });
  }
  function close(skipRestore = false) {
    if (modal.inert) return;
    hide(modal);
    panel.replaceChildren();
    modal.removeAttribute("aria-labelledby");
    submit = null;
    // The timer may have re-rendered, replacing its opener with a fresh button.
    if (!previous?.isConnected && ["jdy-rhythm-label","j37-stuck-btn"].includes(previous?.id))
      previous = byId(previous.id);
    if (!skipRestore) (canFocus(previous) ? previous : trigger).focus();
    previous = null;
  }
  function compactMenu(opening) {
    if (opening && compact.matches && settings.inert) {
      settings.querySelector(".ux-sheet").append(menu);
      show(settings);
      menu.scrollTop = 0;
    } else if ((!opening || !compact.matches) && !settings.inert) {
      hide(settings);
      menuSlot.after(menu);
    }
  }
  function mediaChanged() {
    if (menu.inert) return;
    const item = document.activeElement;
    compactMenu(true);
    (canFocus(item) ? item : menu.querySelector('[tabindex="0"]'))?.focus();
  }
  if (compact.addEventListener) compact.addEventListener("change", mediaChanged);
  else compact.addListener(mediaChanged);
  dismiss.onclick = () => hideMenu(true);

  function setup(layer, onDismiss) {
    const sheet = layer.querySelector(".ux-sheet"), handle = layer.querySelector(".ux-grip");
    let fromBackdrop = false, drag;
    layer.addEventListener("cancel", e => { e.preventDefault(); onDismiss(); });
    // Keep Enter callbacks, cleanup and focus restoration identical on every close path.
    layer.addEventListener("close", () => {
      if (!layer.inert && !layer.hasAttribute("open")) onDismiss();
    });
    layer.addEventListener("pointerdown", e => { fromBackdrop = e.target === layer; });
    layer.addEventListener("click", e => {
      if (e.target === layer && (fromBackdrop || !e.detail)) onDismiss();
      fromBackdrop = false;
    });
    handle.addEventListener("pointerdown", e => {
      if (!e.isPrimary || e.button !== 0 || !compact.matches) return;
      drag = { id: e.pointerId, top: e.clientY };
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener("pointermove", e => {
      if (drag?.id !== e.pointerId || reduced.matches) return;
      const distance = Math.min(120, Math.max(0, e.clientY - drag.top));
      sheet.style.transform = "translateY(" + distance + "px)";
    });
    function end(e) {
      if (e.pointerId !== drag?.id) return;
      const distance = e.clientY - drag.top;
      drag = null;
      sheet.style.removeProperty("transform");
      if (e.type === "pointerup" && distance >= 56) onDismiss();
    }
    for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) handle.addEventListener(event, end);
  }
  setup(modal, () => close());
  setup(settings, () => hideMenu(true));

  // Keep keyboard cycling inside the sheet rather than jumping into browser chrome.
  const activeLayer = () => !modal.inert ? modal : !settings.inert ? settings : null;
  window.addEventListener("resize", () => fit(activeLayer()), {passive:true});
  document.addEventListener("keydown", e => {
    if (e.defaultPrevented || e.isComposing) return;
    const active = activeLayer();
    if (e.key === "Escape") {
      if (active || !menu.inert) {
        e.preventDefault();
        if (active === modal) close();
        else hideMenu(true);
      }
    } else if (active && e.key === "Tab") {
      const root = active === modal ? panel : settings;
      const list = stops(root);
      const current = list.indexOf(document.activeElement);
      if (current < 0 || current === (e.shiftKey ? 0 : list.length - 1)) {
        e.preventDefault();
        (list[e.shiftKey ? list.length - 1 : 0] || root).focus();
      }
    } else if (active === modal && e.key === "Enter" && submit &&
        (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" && (e.ctrlKey || e.metaKey))) {
      e.preventDefault();
      submit();
    }
  });
  document.addEventListener("focusin", e => {
    const layer = activeLayer();
    if (layer?.classList.contains("legacy") && !layer.contains(e.target)) {
      (stops(layer)[0] || panel).focus();
    } else if (!layer && e.target.matches(":focus-visible") && e.target.closest(".app-workspace") &&
        !e.target.closest(".tasks-dock")) {
      requestAnimationFrame(() => reveal(e.target));
    }
  });
  return {open, close, compactMenu};
}

// Supplement browser focus scrolling for sticky toolbars, update notices and Undo.
function reveal(target) {
  if (target !== document.activeElement || target.id === "main-content") return;
  const rect = target.getBoundingClientRect();
  const header = document.querySelector(".app-shell>header");
  let top = header && ["fixed","sticky"].includes(getComputedStyle(header).position)
    ? header.getBoundingClientRect().bottom + 6 : 6;
  let bottom = innerHeight - 6;
  for (const block of document.querySelectorAll("#bottom-nav,#sw-update-banner,.tasks-dock,#toast")) {
    if (!["sticky","fixed"].includes(getComputedStyle(block).position) || !block.getClientRects().length) continue;
    const box = block.getBoundingClientRect();
    if (box.left < rect.right && box.right > rect.left && box.top > top) bottom = Math.min(bottom, box.top - 6);
  }
  if (!rect.height || bottom - top < 24) return;
  if (rect.top < top || rect.height > bottom - top) window.scrollBy(0, rect.top - top);
  else if (rect.bottom > bottom) window.scrollBy(0, rect.bottom - bottom);
}
