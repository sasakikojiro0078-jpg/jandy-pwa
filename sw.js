'use strict';
const {version, release, integrity} = {"version":"69fd3481c472992c","release":{"version":"5.1.0-preview.1","summary":"Проверка делом, личная заметка и карточка-манифест.","summaryEn":"Reality checks, private notes and manifesto cards."},"integrity":{"/about.en.html":"KAm+7h9Agt1VKbztKvcSQZxF3KqpUSlcl8mbWj5qh/E=","/about.html":"1WUzbEv5qbvNFmZDjC6iNcpvs/8nZEvMVl8KAd88tY0=","/app.js":"B3rl79pvpaEFSgLfEz7Gyy04HFkoaAACrdxbtAQX+nI=","/appearance.js":"YLZrchCRQ9dbevpwkTcFz+vTDrk1uC6wZvUMEc5PWyU=","/core.js":"md8ypB2a2Mv69J74FSHdZpF+MJytdIhJi//R9zwVE84=","/design.css":"rlbMJs50fGm83Q2FQqGkhZgLD2yaFp4n7Jkr6r34lr4=","/en.html":"j4vqo0xoysiP5GvRa5GJmpKnyK+wjw+V7papdi4l6NM=","/en.json":"FPg9ENgq+98lI3mYluzH3Z+RGC9a8UGwmTSpwzlv3hM=","/favicon.ico":"YflntAzxf2ME0En+MGMTO/tX6MBca5g5BymY5qWW8BU=","/fonts/literata-italic-cyrillic.woff2":"5EBbKXWG+2jpKEKEYnfOcAlvdHFbuDLxxBNrTnaK5QE=","/fonts/literata-italic-latin.woff2":"aA+LIbCw+lwopUWbYIPq376K6fVdbq0jCueKJ45ynSQ=","/fonts/literata-normal-cyrillic.woff2":"nOgbCnGC0hekSWAxjbRv23JFmx/79Hq8w8Rn+cWhbN8=","/fonts/literata-normal-latin.woff2":"JAlUH9X4qVAQgrzo/MhBo0w9Uq03U1EDz/wsEFvDTY8=","/fonts/onest-cyrillic.woff2":"MUMUhZ7IjC49TN1xxJmbxYtkCp9MnVN8Zu977pXLw2I=","/fonts/onest-latin-ext.woff2":"K/OKuD8dNcFyH+UiirtmyQ9Bcgd6MVVGC/H0dNNh+QM=","/fonts/onest-latin.woff2":"RT83mGPT2zvV5Zc44reDL2CKCtd6AQEk+AZ/nwmEbdk=","/freedom-core.js":"RCt5OA0wCxJg30Uum9OCDqrmb3MLkc+f8v9wDuAx2VE=","/icons/apple-touch-icon.png":"Q19EgTv6xL8p0BUqF1NHjmzw/yXW0P0vUib4sTgUc6k=","/icons/icon-192.png":"iDAjT3J1ktP3UFEA+W/Jb+w8kXEosJdwV3XWP9N2u6o=","/icons/icon-512.png":"Gei1lb8B+ThDce+BJsRazvZpSGt3GksEg+QIyO8Kmdk=","/icons/icon-96.png":"jOqGWfStJ9BAUqeaK21/ks6aKAqrn9IcbURCrb/X0qE=","/icons/icon-maskable-192.png":"cJPE+32C37b6KHmcpDq8cFO3gmlyd7PG10UjwnY0trI=","/icons/icon-maskable-512.png":"rIlPm4mTjjpeYK8t2mGatMovm1kYUgnIDq7ZvcVMyds=","/icons.js":"kwarvn+PJvTnlIAK83heqH4n2W763jXpJRAiBKaZuH0=","/index.html":"NK/oqvoXL46y9pPpwqlIOoVpCTl/d0ygWeV1phSomOI=","/landscape.js":"UoZg0Cj9PS10NWKKpYV1f1wk+Tp+itcrrcP4ligNf1M=","/manifest-card.js":"EhBsck7Uvak6dtb991eaqTB7Ge5iIdeQRxxBeAMSIcE=","/manifest.en.webmanifest":"OsvSrvXV8U+Gx5b6hqtdolyPRW6/tBiruuK5/hwDMN0=","/manifest.webmanifest":"P7/hKDkbG2wP2auGZHzr+mqyjrb/63mQ7RqFzoUA5O0=","/privacy.en.html":"Ke04Trfe9dHZE9QZgiXbGWc8kotCJMt/rSZXmLnyA1U=","/privacy.html":"1T4gUyFYcxF3XHIgZzafNIo/4mWu4TO99UNpyB7NtGk=","/ru.json":"YC/1vLmcU5KwEk2+/mVQ46FPDQn2trTLWPMZVpVKED0=","/vendor/supabase.js":"EppUOenI8vjlepbxi2L0l/b5UcBD75iFAJ1Pd4BTrfg=","/wall-client.js":"r1tl8RTBQcSbMSxLvG+Nv8ALMzp9Hz/C+nslqPjDRJQ=","/wall-config.js":"vXgKigCUqBKPzaVwgrAS4VqyrapYMKpIat3xyYU0NjE="}};
const prefix = 'jandy-app-shell-';
const name = prefix + version;
const paths = Object.keys(integrity);
const appRoutes = {
  '/':'/index.html','/index.html':'/index.html','/tasks':'/index.html',
  '/history':'/index.html','/detector':'/index.html','/progress':'/index.html','/focus':'/index.html','/wall':'/index.html','/en.html':'/en.html',
  '/english.html':'/en.html','/english':'/en.html','/en':'/en.html'
};
const routes = {...appRoutes, '/about':'/about.html','/privacy':'/privacy.html',
  '/about.en':'/about.en.html','/privacy.en':'/privacy.en.html',
  '/apple-touch-icon.png':'/icons/apple-touch-icon.png','/icon-192.png':'/icons/icon-192.png'};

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
    await fill(cache, paths);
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
// Do not discard an busy earlier client or switch controllers without explicit consent.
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
// separately. A user opts in to activate it only when all clients consent.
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
