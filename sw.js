'use strict';
const {version, release, integrity} = {"version":"87be749456d69dee","release":{"version":"4.0.0-beta.2","summary":"Добавили ценности, Агон-сессии и дневник.","summaryEn":"Added values, Agon sessions and a journal."},"integrity":{"/about.en.html":"RvPp03So2EvEL3y7oovNYOJj2+NyL1Rz/XFJe7p5z1E=","/about.html":"hkOnSf7Pnv3Lty7RBNt/QXiozjUxfSnxm60hTJx3m+g=","/assets/agon.e486cc07d470.js":"+7cBqoKgBz2za9SiP6QYnCID4sqneXDNeFdJW8CaR5A=","/assets/app.1901ee767f7a.js":"3WLxMlURXKK8eU3kqS4/Q4QReA251n68CicezCo4ekY=","/assets/backups.ab5582d90b07.js":"El4wSA2CTnpEI9Q59zgZ3XRNYhezVTwt2Hkj1OxJjww=","/assets/guide-views.e4b41030c95b.js":"OdTeGXyebtTjMnMmBrF17jzG6kNwpNC1FAD59yKcyXM=","/assets/locales/en.92ae49d60b30.json":"kq5J1gswT61enOh0wT+h4r8Hd82IL+NGWA01HvmbQwk=","/assets/locales/ru.6002c9589382.json":"YALJWJOCLfaO+8tqDWc80m2R+Muaae/jZweeP5MIH4g=","/assets/ml-model.b630739bec75.bin":"tjBzm+x1Kes9RceLLQI+aViyFg/FiBkIpPAyf4x/x7M=","/assets/ml.worker.5434911d7a0c.js":"VDSRHXoMA17lQtZ6WPEzh446zlKnjYrV92MzJfWBkW4=","/assets/progress.3f30504ea270.css":"PzBQTqJwIWJWZy8BNqUdTCwnisGcO9g5llLKYCxQESQ=","/assets/progress.6f7eba157fdd.js":"+SHNBAvBmp1M7dImgVA1PoKVyDy/o/rLAnB7eHIiSBk=","/assets/promo.8be5461e7722.css":"i+VGHnciIIqRdyPHm6yrJylLcaJP8a1MacOixoQ0KsU=","/assets/runtime.07e618447f5b.js":"weeNhYgDBvHxbBAUKRu1Jelxdo5kpLM8+Cam5INwPRk=","/assets/sound.worker.3c7b46143e5a.js":"PHtGFD5az5Q3GQMU4A93oGgVcFjeLwmzXwpflspnx+E=","/assets/styles.8af9836697f4.css":"ivmDZpf0ui2SkP6Ij3NZ/Bzu1bIK6n559gYTeJbaVMo=","/assets/task-views.d5e8e095131b.js":"FGN+6XxCSjB3pEIqA6E2VfrqQmSbVv4L/98JOOTa038=","/assets/timer.worker.320e42f273a2.js":"Mg5C8nOiM3z7GfEKXV/G+fa9xFUtqwiN99JyGZ0bhdk=","/en.html":"ZqcDDtFMOC/8nwcbS8FWgcf7xCxMS0s9XMFvON98e7c=","/favicon.ico":"YflntAzxf2ME0En+MGMTO/tX6MBca5g5BymY5qWW8BU=","/fonts/onest-cyrillic.woff2":"MUMUhZ7IjC49TN1xxJmbxYtkCp9MnVN8Zu977pXLw2I=","/fonts/onest-latin-ext.woff2":"K/OKuD8dNcFyH+UiirtmyQ9Bcgd6MVVGC/H0dNNh+QM=","/fonts/onest-latin.woff2":"RT83mGPT2zvV5Zc44reDL2CKCtd6AQEk+AZ/nwmEbdk=","/icons/apple-touch-icon.png":"Q19EgTv6xL8p0BUqF1NHjmzw/yXW0P0vUib4sTgUc6k=","/icons/icon-192.png":"iDAjT3J1ktP3UFEA+W/Jb+w8kXEosJdwV3XWP9N2u6o=","/icons/icon-96.png":"jOqGWfStJ9BAUqeaK21/ks6aKAqrn9IcbURCrb/X0qE=","/index.html":"RKMSrN0WQQ8ZF+fYzlmmJLcRn6jZrF3FoC56W3jzkdQ=","/manifest.en.webmanifest":"WVVSO5DR0CTX/If6z0nBEVBN+ReOCcZBVcQW5piBjM8=","/manifest.webmanifest":"NFQw5eUl4lml9Ru8EvxjqVJjTpEmQFEYC0Ntq/HQhLM=","/privacy.en.html":"qasBhFWNwAhOifz57eN5kz6jkNM/IsKAMAFaS2c7D+8=","/privacy.html":"/ESzwKIw5YzW+/NkdnV6i6fXkhOa7/yhOllwzWxVcFU="}};
const prefix = 'jandy-app-shell-';
const name = prefix + version;
const paths = Object.keys(integrity);
const appRoutes = {
  '/':'/index.html','/index.html':'/index.html','/tasks':'/index.html',
  '/progress':'/index.html','/focus':'/index.html','/wall':'/index.html','/en.html':'/en.html',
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
