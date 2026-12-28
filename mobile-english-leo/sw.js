const PREFIX = 'leo:' + self.registration.scope + ':'
const CACHE = PREFIX + 'v14-entry-1-c7b587ce'
const files = [
  '',
  'index.html',
  'app.js',
  'games.js',
  'ask.js',
  'lion.js',
  'art.js',
  'cards.js',
  'edition.js',
  'app.css',
  'leo.css',
  'app.webmanifest',
  'config.js',
  'story.css',
  'shop.js',
  'fonts/bubble.woff2',
  'fonts/maru.woff2',
  'img/book.svg',
  'img/icon-192.png',
  'img/icon-512.png',
]
for (const id of ['shopping', 'cooking', 'animals', 'tomato', 'school']) files.push('img/' + id + '.jpg')
for (const j of [0, 1])
  for (const ext of ['.jpg', '-0.mp3', '-1.mp3']) files.push('media/shopping-' + j + ext)
const urls = new Set(files.map((path) => new URL(path, self.registration.scope).href))
self.addEventListener('install', (e) =>
  e.waitUntil(
    (async () => {
      const c = await caches.open(CACHE)
      await c.addAll([...urls].map((u) => new Request(u, { cache: 'reload' })))
      await self.skipWaiting()
    })(),
  ),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const n of await caches.keys())
        if (n.startsWith(PREFIX) && n !== CACHE) await caches.delete(n)
      await self.clients.claim()
    })(),
  ),
)
// Never match the API, orders, album JSON, QR codes, admin or purchased files.
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  u.hash = ''
  if (
    e.request.mode === 'navigate' &&
    u.origin === location.origin &&
    u.pathname === new URL(self.registration.scope).pathname &&
    u.search === '?locked=1'
  )
    u.search = ''
  if (e.request.method !== 'GET' || !urls.has(u.href)) return
  e.respondWith(
    (async () => {
      const c = await caches.open(CACHE),
        saved = await c.match(u.href)
      if (!saved) return fetch(e.request)
      const range = e.request.headers.get('range')?.match(/^bytes=(\d+)-(\d*)$/)
      if (!range || !u.href.endsWith('.mp3')) return saved
      const b = await saved.arrayBuffer(),
        n = b.byteLength,
        i = Number(range[1]),
        j = Math.min(n - 1, Number(range[2] || n - 1))
      if (i > j) return new Response(null, { status: 416 })
      return new Response(b.slice(i, j + 1), {
        status: 206,
        headers: {
          'Content-Type': 'audio/mpeg',
          'Content-Length': String(j - i + 1),
          'Accept-Ranges': 'bytes',
          'Content-Range': `bytes ${i}-${j}/${n}`,
        },
      })
    })(),
  )
})
