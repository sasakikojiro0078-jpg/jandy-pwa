/** Locale-independent routes for the three views; never put task or timer data in a URL. */
const tabs = Object.freeze({ dialog: "focus", tasks: "tasks", counter: "progress" });
const views = Object.freeze(Object.fromEntries(Object.entries(tabs).map(([view, path]) => [path, view])));
const owns = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

export function viewFromLocation(english, pathname, query) {
  if (english) {
    const requested = new URLSearchParams(query).get("tab");
    return owns(views, requested) ? views[requested] : "dialog";
  }
  if (pathname === "/" || pathname === "/index.html") return "dialog";
  const requested = pathname.slice(1);
  return owns(views, requested) ? views[requested] : undefined;
}
export function localeDestination(english, view) {
  const tab = owns(tabs, view) ? tabs[view] : "focus";
  return english ? (tab === "focus" ? "/" : "/" + tab) : (tab === "focus" ? "/en.html" : "/en.html?tab=" + tab);
}
