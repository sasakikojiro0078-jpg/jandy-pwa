(() => {
  let scheme;
  try { scheme = localStorage.getItem('jandy.truth.theme.v1'); } catch {}
  const dark = scheme === 'dark' || (scheme !== 'light' && matchMedia('(prefers-color-scheme:dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]').content = dark ? '#171916' : '#f7f4ec';
})();
