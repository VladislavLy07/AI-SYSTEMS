const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

async function test() {
 const events = {};
 const scope = 'https://example.github.io/AI-SYSTEMS/';
 const previous = 'bankflow-shell-old';
 const oldFiles = new Map([[scope, {build: 'previous'}]]);
 const storage = new Map([[previous, oldFiles], ['other-app', new Map()]]);
 let failInstall = true, skip = false, claimed = false, offline = false;
 const caches = {
  async open(key) {
   if (!storage.has(key)) storage.set(key, new Map());
   const files = storage.get(key);
   return {
    async addAll(requests) {
     assert(requests.every(request => request.cache === 'reload'));
     if (failInstall) throw Error('required asset unavailable');
     for (const request of requests) files.set(request.url, {build: 'new'});
    },
    async match(request, {ignoreSearch = false} = {}) {
     const url = new URL(request.url || request);
     if (ignoreSearch) url.search = '';
     return files.get(url.href);
    }
   };
  },
  keys: async () => [...storage.keys()],
  delete: async key => storage.delete(key)
 };
 const ctx = {URL, Request, Response, caches, fetch: async () => {
  if (offline) throw Error('offline');
  return {ok: true, build: 'network'};
 }, self: {registration: {scope}, skipWaiting: async () => {skip = true;},
  clients: {claim: async () => {claimed = true;}},
  addEventListener: (type, handler) => {events[type] = handler;}}};
 vm.runInNewContext(fs.readFileSync('sw.js', 'utf8'), ctx);
 const dispatch = (type, event = {}) => {
  let promise;
  const capture = value => {promise = value;};
  events[type]({...event, waitUntil: capture, respondWith: capture});
  return promise;
 };
 await assert.rejects(dispatch('install'), /required asset unavailable/);
 assert.equal(skip, false);
 assert.equal(claimed, false);
 assert.equal(storage.get(previous).get(scope).build, 'previous');

 failInstall = false;
 await dispatch('install');
 assert.equal(skip, true);
 assert(storage.has(previous));
 await dispatch('activate');
 assert.equal(claimed, true);
 assert(!storage.has(previous));
 assert(storage.has('other-app'));
 const fetchEvent = (url, mode = 'navigate', method = 'GET') => dispatch('fetch', {request: {url, mode, method}});
 assert.equal((await fetchEvent(scope)).build, 'new');
 assert.equal((await fetchEvent(scope + 'unknown')).build, 'network');
 offline = true;
 assert.equal((await fetchEvent(scope + 'index.html?refresh')).build, 'new');
 assert.equal((await fetchEvent(scope + 'unknown')).build, 'new');
 assert.equal(fetchEvent(scope + 'api/requests'), undefined);
 assert.equal(fetchEvent(scope + 'index.html', 'navigate', 'POST'), undefined);
 assert.equal(fetchEvent('https://example.github.io/Other/'), undefined);
 console.log('Service worker: failed install preserves previous build, activation and offline scope OK');
}
test().catch(error => {console.error(error); process.exitCode = 1;});
