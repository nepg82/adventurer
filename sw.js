importScripts('version.js');
// GitHub Pages sites share one origin, so only ever touch caches with this prefix.
const PREFIX = 'adventurer-';
const CACHE = PREFIX + self.BUILD;
const CORE = ['./', 'index.html', 'version.js', 'manifest.json',
  'js/biome-registry.js',
  'biomes/ruins/biome.js', 'biomes/rooftops/biome.js',
  'biomes/canyon/biome.js', 'biomes/snow/biome.js',
  'biomes/salt/biome.js', 'biomes/cavern/biome.js',
  'js/levels.js', 'js/render.js', 'js/sprites.js'];
const EXTRA = [
  'sprites/p/him.png', 'sprites/p/him_armed.png',
  'sprites/p/her.png', 'sprites/p/her_armed.png',
  'sprites/p/trogdor.png', 'sprites/p/trogdor_armed.png',
  'sprites/p/ickis.png', 'sprites/p/ickis_armed.png',

  'sprites/b/reload.png',

  'sprites/e/bones.png', 'sprites/e/jim.png', 'sprites/e/johnwayne.png',
  'sprites/e/korg.png',

  'sprites/f/drake.png', 'sprites/f/spud.png',

  'app-icons/app-icon-192.png', 'app-icons/app-icon-512.png'
];
const fresh = url => new Request(url, { cache: 'reload' });

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(CORE.map(fresh));
  // a missing image (such as her sheets, for now) must not block the install
  await Promise.allSettled(EXTRA.map(u => c.add(fresh(u))));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys())
    if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = (await c.match(r)) || (r.mode === 'navigate' && await c.match('index.html'));
    if (hit) return hit;
    const res = await fetch(r);
    // re-save anything missing (e.g. if another app cleared this cache); skip ?cache-busting requests
    if (res.ok && !new URL(r.url).search) e.waitUntil(c.put(r, res.clone()));
    return res;
  })());
});
