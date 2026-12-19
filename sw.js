'use strict';
const {version, release, integrity} = {"version":"f8f4db903361e8f3","release":{"version":"3.7.0","summary":"Упрощён экран таймера и итог подхода.","summaryEn":"Simpler timer and session summary."},"integrity":{"/about.en.html":"dCmcAhHP71oOD3EjJJfOrXeJp9+EFzdLUQA6oo5BPg4=","/about.html":"kclZlCvjY6nlgNerfoKxXsk1S8+JIImqVBtqJeNpox0=","/assets/Dialog.06768a9cd657.js":"al7pBFe5PGTu9atbt+mv8i0jPhHxFpXcxurwse9IZTg=","/assets/app.9a7e63517b9e.js":"S/Z7ZlQNSPbgnFj64qHsdjk8nre6ffvlukq3n82y2YM=","/assets/chunk.84772e2b496a.js":"MugR0YobbOX3dG+6U2YFXvcfkV/dxNcwrcjzdhGvBnc=","/assets/chunk.c16529d58adb.js":"ImZEf/5Yzqqj0xPjCeSB6MqdnQwdL7afJm+InTlFzmA=","/assets/chunk.f6fbe0fe92cb.js":"Gp3rjNagRb4lXwf4eg+65Ym1ezb5syDF7ESgHqxPldk=","/assets/guide-views.1fcaf8886e46.js":"AEh3PQ2FNaTYdOlUoJRJ/WYV0z+9pIRmZdGR84jnpRQ=","/assets/lazy-progress.f3cb93d866a1.js":"0S9ibrGAcfXVHIzVwBu985b/Ru002o6nNAMd4kAgV58=","/assets/locales/en.7a22fd905577.json":"nx0IHejOdDEAxeYe27ehJqz9XrAqBrtPDH0WVAxwrJo=","/assets/locales/ru.0d407c67daeb.json":"pPbG7w14n+LSRB7fVSBpWyPn5aXV5o/6GzOMKHNDT9I=","/assets/ml-model.23c301d00842.bin":"tjBzm+x1Kes9RceLLQI+aViyFg/FiBkIpPAyf4x/x7M=","/assets/ml.worker.a52e2bb95af0.js":"lyisN7DxB8p9LbJ9Hg6Sb1rxcq33GteCVnwTaVtl5Gs=","/assets/persistence.4c7ab06bac23.js":"xLig0pCnGxEbg2Ame7j1xVxaxMMlFBJGRtNRFVPQaRk=","/assets/progress.3ade802831a0.css":"DyqamizhFjUfS5Hig4FCjBvr/QjInUs+s3+bLBI0qdU=","/assets/progress.912884ec0175.js":"u9H2nCQl1eR63GdUIQszHEWrXMRzzHuCDRBDqvq3Gjc=","/assets/promo.49acd8f34db4.css":"Mg9mmxb8Cut/3jyS6yNii8Ptod0oSNFiXbbyvSEF36o=","/assets/routes.9904f7d62925.js":"26QhsSKrUzU5MrODj+EMhZkrhZAx2a2q+0sSpIKMbRc=","/assets/sound.worker.9bb57ebe965a.js":"O9Eo/3gXojxIBkaSKthI7OOWEOvlaGBnkjOL8kaWRQQ=","/assets/styles.ada1e99954ab.css":"12qvfWACyRHZJTHmKLRWCeSj796MWW/CvzdxFsM80eI=","/assets/task-views.b1c79bd08c76.js":"B3tmUnX3JLr7Z6snQ4yWPEmIxR/VCDa4iSBOkIl0ckg=","/assets/timer.worker.dd0cc75b1876.js":"/n51pOv7x84XXxzjopZQCatvvwBj5vcqkr9bjI+YKF8=","/assets/ux.67cc080741da.css":"DnK/P+N66xIxMuC0BAX7MId0/MUcaDupnoNK156HNoY=","/assets/ux.bd54e5322ec5.js":"3ozUGDP72nIxq8odg1xb3DBX0DOqppOUlJYP3A6QGv0=","/en.html":"wOS8fSYGYIhKF4KQtyb/lTaUpaLqBitHG8H7pAGHaCY=","/favicon.ico":"YflntAzxf2ME0En+MGMTO/tX6MBca5g5BymY5qWW8BU=","/fonts/onest-cyrillic.woff2":"MUMUhZ7IjC49TN1xxJmbxYtkCp9MnVN8Zu977pXLw2I=","/fonts/onest-latin-ext.woff2":"K/OKuD8dNcFyH+UiirtmyQ9Bcgd6MVVGC/H0dNNh+QM=","/fonts/onest-latin.woff2":"RT83mGPT2zvV5Zc44reDL2CKCtd6AQEk+AZ/nwmEbdk=","/icons/apple-touch-icon.png":"Q19EgTv6xL8p0BUqF1NHjmzw/yXW0P0vUib4sTgUc6k=","/icons/icon-192.png":"iDAjT3J1ktP3UFEA+W/Jb+w8kXEosJdwV3XWP9N2u6o=","/icons/icon-96.png":"jOqGWfStJ9BAUqeaK21/ks6aKAqrn9IcbURCrb/X0qE=","/index.html":"zeE30zjyCcw4ehQ4kxPskruxhGie4ucsXqBfh+sWSas=","/manifest.en.webmanifest":"WVVSO5DR0CTX/If6z0nBEVBN+ReOCcZBVcQW5piBjM8=","/manifest.webmanifest":"NFQw5eUl4lml9Ru8EvxjqVJjTpEmQFEYC0Ntq/HQhLM=","/privacy.en.html":"sX/9b1h8ZzQhcJd0S+BOrtHVDSZJBS5lRDq41fePv8Y=","/privacy.html":"QbNwMA10/xjWUtDB5oYH2s8VsgmiLionWFpCa/2taa8="}};
const prefix = 'jandy-app-shell-';
const name = prefix + version;
const paths = Object.keys(integrity);
const appRoutes = {
  '/':'/index.html','/index.html':'/index.html','/tasks':'/index.html',
  '/progress':'/index.html','/focus':'/index.html','/en.html':'/en.html',
  '/english.html':'/en.html','/english':'/en.html','/en':'/en.html'
};
const routes = {...appRoutes, '/about':'/about.html','/privacy':'/privacy.html',
  '/about.en':'/about.en.html','/privacy.en':'/privacy.en.html',
  '/apple-touch-icon.png':'/icons/apple-touch-icon.png','/icon-192.png':'/icons/icon-192.png'};
const model = path => /\/ml(?:[.-]|\/)/i.test(path);
const correctMime = (key, res) => {
  const type = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (key.endsWith('.html')) return type === 'text/html';
  if (key.endsWith('.css')) return type === 'text/css';
  if (/\.m?js$/.test(key)) return /^(text|application)\/(javascript|ecmascript)$/.test(type);
  return type !== 'text/html';
};
const load = (key, options={}) => fetch(new URL(key,self.location.origin).href,
  {cache:'no-cache',credentials:'same-origin',redirect:'error',...options});
const valid = (key,response) => response.status === 200 && !response.redirected && correctMime(key,response);

// Fetch the actual release bytes. Don't bless a stale CDN response, a login
// page, or two partially overlapping deployments as one offline installation.
async function fetchPinned(key, options={}) {
  const res = await load(key,{...options,integrity:'sha256-' + integrity[key]});
  if (!valid(key,res)) throw Error('Unusable shell asset: '+key);
  return res;
}
async function fill(cache,keys) {
  // Begin writing only after the whole group has been validated.
  const results = await Promise.all(keys.map(key => fetchPinned(key)));
  await Promise.all(results.map((res,index) => cache.put(keys[index],res)));
}
async function populate() {
  const cache = await caches.open(name);
  try {
    await fill(cache, paths.filter(key => !model(key)));
    await fill(cache, paths.filter(model));
  } catch(error) {
    await caches.delete(name);
    throw error;
  }
}
self.addEventListener('install',event => event.waitUntil(populate()));

async function activate() {
  await self.clients.claim();
  const old = (await caches.keys()).filter(key => key.startsWith(prefix) && key !== name);
  await Promise.all(old.map(key => caches.delete(key)));
}
self.addEventListener('activate',event => event.waitUntil(activate()));

const appClients = async () => (await self.clients.matchAll({type:'window',includeUncontrolled:true}))
  .filter(client => Object.prototype.hasOwnProperty.call(appRoutes,new URL(client.url).pathname));
// Timeouts, sleeping tabs and tabs whose state has not hydrated are busy.
// Do not discard an active timer or switch controllers without explicit consent.
const busy = client => new Promise(resolve => {
  const ch = new MessageChannel();
  const finish = value => {clearTimeout(timer); ch.port1.close(); resolve(value);};
  const timer = setTimeout(() => finish(true), 1600);
  ch.port1.onmessage = e => finish(e.data !== false);
  try {client.postMessage({type:'BUSY'},[ch.port2]);}
  catch {finish(true);}
});
async function requestActivation(source) {
  const windows = await appClients();
  if ((await Promise.all(windows.map(busy))).some(Boolean)) {
    source?.postMessage({type:'DEFER'});
    return;
  }
  await self.skipWaiting();
}
let repairPending;
async function repair() {
  const cache = await caches.open(name);
  const missing = (await Promise.all(paths.map(async key => await cache.match(key) ? null : key))).filter(Boolean);
  if (missing.length) await fill(cache,missing);
}
self.addEventListener('message',event => {
  switch(event.data?.type) {
    case 'GET_RELEASE': event.ports[0]?.postMessage(release); break;
    case 'SKIP_WAITING': event.waitUntil(requestActivation(event.source)); break;
    case 'CHECK':
      repairPending ||= repair().finally(() => {repairPending = null;});
      event.waitUntil(repairPending.catch(() => event.source?.postMessage({type:'CACHE_MISSING'})));
      break;
  }
});

// Navigations are always attempted over the network first. HTML is never
// allowed to refer to an asset outside the active release. Serve the pinned
// copy during an upgrade; browser and app update checks stage the new worker
// separately. A user opts in to activate it only after a focus session.
async function documentFirst(key) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    return await fetchPinned(key,{signal:controller.signal});
  } catch {} finally {clearTimeout(timeout);}
  const cached = await (await caches.open(name)).match(key);
  return cached || new Response(key.includes('en.') || key === '/en.html'
    ? 'Offline copy unavailable. Reconnect and reload.'
    : 'Нет сохранённой копии страницы. Подключитесь к сети и обновите её.',
    {status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
}
async function assetFirst(key) {
  const cache = await caches.open(name);
  const cached = await cache.match(key);
  if (cached) return cached;
  const fresh = await fetchPinned(key);
  try {await cache.put(key,fresh.clone());} catch {}
  return fresh;
}
self.addEventListener('fetch',event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || req.headers.has('range')) return;
  const key = routes[url.pathname] || url.pathname;
  if (!Object.prototype.hasOwnProperty.call(integrity,key)) return;
  event.respondWith(key.endsWith('.html') ? documentFirst(key) : assetFirst(key));
});
self.addEventListener('notificationclick',event => {
  event.notification.close();
  event.waitUntil(appClients().then(list => list[0]?.focus() ||
    self.clients.openWindow(event.notification.data?.lang === 'en' ? '/en.html' : '/')));
});
