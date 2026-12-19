let stylesheet;

export function loadProgressStyle(href) {
  if (stylesheet) return stylesheet;
  stylesheet = new Promise(resolve => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.onload = () => resolve(true);
    link.onerror = () => {
      link.remove();
      stylesheet = undefined;
      resolve(false);
    };
    document.head.append(link);
  });
  return stylesheet;
}

/** Don't compete with first-screen rendering during a fresh installation. */
export function afterFirstPaint() {
  return new Promise(resolve => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(finish, document.hidden ? 350 : 1200);
    if (!document.hidden && typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => requestAnimationFrame(finish));
    }
  });
}
