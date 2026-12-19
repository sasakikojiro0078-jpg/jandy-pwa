'use strict';
const {version, release, integrity} = {"version":"2ab32183e3fdbf45","release":{"version":"3.6.0","summary":"Новый дизайн «Фокуса», «Задач» и «Прогресса».","summaryEn":"Redesigned Focus, Tasks and Progress."},"integrity":{"/about.en.html":"PntQe7iqguixJHoKd+nptdOVZtqHsalMcKTPhcdAAms=","/about.html":"Vnvwgtt6w6cV4V1EGU77BWBvs1BpL9S8VKoiGIFMaDU=","/assets/Dialog.0622d6b422c3.js":"al7pBFe5PGTu9atbt+mv8i0jPhHxFpXcxurwse9IZTg=","/assets/app.82196b8e6f0d.js":"aZXkAWpXeELnRakOrR7uO8T8t+tKizoIoAwbZ1Ryx+k=","/assets/chunk.3cc80ad7072d.js":"kdAcAL/MRM9atPZFv+I31TKoLsvgNdcCW66sGV5QicU=","/assets/chunk.4f2680bb4431.js":"gdQkgWhFiyI5OuWDIZN1GMCazq4yNwPN17AfRQrnlmU=","/assets/chunk.58266403321b.js":"a9yQnG4dbowLBSAJHgZ7PEIP9eQO5JzIgQI8KlgEZ+g=","/assets/guide-views.b15371ca0080.js":"AEh3PQ2FNaTYdOlUoJRJ/WYV0z+9pIRmZdGR84jnpRQ=","/assets/lazy-progress.c960feb9ef99.js":"0S9ibrGAcfXVHIzVwBu985b/Ru002o6nNAMd4kAgV58=","/assets/locales/en.038e7b20cc12.json":"nx0IHejOdDEAxeYe27ehJqz9XrAqBrtPDH0WVAxwrJo=","/assets/locales/ru.a985e0ff1d58.json":"pPbG7w14n+LSRB7fVSBpWyPn5aXV5o/6GzOMKHNDT9I=","/assets/ml-model.c3c548912a03.bin":"tjBzm+x1Kes9RceLLQI+aViyFg/FiBkIpPAyf4x/x7M=","/assets/ml.worker.b2ee346a1314.js":"V3qThrB82uHFmlikicHSuSEWJCeUSOfJj0EPY6GxUtk=","/assets/persistence.54dfc45e2781.js":"xLig0pCnGxEbg2Ame7j1xVxaxMMlFBJGRtNRFVPQaRk=","/assets/progress.a31c4af3c1cb.css":"DyqamizhFjUfS5Hig4FCjBvr/QjInUs+s3+bLBI0qdU=","/assets/progress.beae112173a6.js":"K1Faa4Gf3lyk3wD9FAnAsw3mnQkPdY1Th9ZeXNAxrUI=","/assets/promo.0e24e360a0d3.css":"Mg9mmxb8Cut/3jyS6yNii8Ptod0oSNFiXbbyvSEF36o=","/assets/routes.1078c453493e.js":"26QhsSKrUzU5MrODj+EMhZkrhZAx2a2q+0sSpIKMbRc=","/assets/sound.worker.192961c4dce3.js":"O9Eo/3gXojxIBkaSKthI7OOWEOvlaGBnkjOL8kaWRQQ=","/assets/styles.e76f87fa865b.css":"12qvfWACyRHZJTHmKLRWCeSj796MWW/CvzdxFsM80eI=","/assets/task-views.084c3109156a.js":"B3tmUnX3JLr7Z6snQ4yWPEmIxR/VCDa4iSBOkIl0ckg=","/assets/timer.worker.bee71bedf289.js":"/n51pOv7x84XXxzjopZQCatvvwBj5vcqkr9bjI+YKF8=","/assets/ux.1d48308b23e8.js":"CtLqzzivT+cE4LhQyOsl7veKRTZZtJReAXUYO/5AMkg=","/assets/ux.2648b59ddbbc.css":"tAKfwGsNH/Qzo6qE6//j4gHTgw9Lw+9dOBD36DaXA48=","/en.html":"ZWqy3J5CWZWgJ6NpjEgGgT4GtxJ6R11cKqF+rED9+H8=","/favicon.ico":"YflntAzxf2ME0En+MGMTO/tX6MBca5g5BymY5qWW8BU=","/fonts/onest-cyrillic.woff2":"MUMUhZ7IjC49TN1xxJmbxYtkCp9MnVN8Zu977pXLw2I=","/fonts/onest-latin-ext.woff2":"K/OKuD8dNcFyH+UiirtmyQ9Bcgd6MVVGC/H0dNNh+QM=","/fonts/onest-latin.woff2":"RT83mGPT2zvV5Zc44reDL2CKCtd6AQEk+AZ/nwmEbdk=","/icons/apple-touch-icon.png":"Q19EgTv6xL8p0BUqF1NHjmzw/yXW0P0vUib4sTgUc6k=","/icons/icon-192.png":"iDAjT3J1ktP3UFEA+W/Jb+w8kXEosJdwV3XWP9N2u6o=","/icons/icon-96.png":"jOqGWfStJ9BAUqeaK21/ks6aKAqrn9IcbURCrb/X0qE=","/index.html":"KatG/YlN0kvqTyjbnc2Tq/L3LNBFWcYHJEWuSHRmcB0=","/manifest.en.webmanifest":"WVVSO5DR0CTX/If6z0nBEVBN+ReOCcZBVcQW5piBjM8=","/manifest.webmanifest":"NFQw5eUl4lml9Ru8EvxjqVJjTpEmQFEYC0Ntq/HQhLM=","/privacy.en.html":"AxOIVulUPjvD1bxE7xUyIO5/Yh1itB8q9rpAgBIyv9I=","/privacy.html":"UBzZ9xQ3vtH8wUHvz9bG62+rpRk7pMO6cTm8Fdj9jzw="}};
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
