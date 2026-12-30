const cacheName = 'nexo-sales-shell-v54'
const appShell = [
  '/',
  '/app',
  '/vendas',
  '/manifest.webmanifest',
  '/sales-app-icon.svg',
  '/sales-app-icon-192.png',
  '/sales-app-icon-512.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(appShell)))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key.startsWith('nexo-sales-shell-') && key !== cacheName)
        .map((key) => caches.delete(key)),
    )).then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(async (response) => {
      if (response.ok) return response
      const fallbackPath = url.pathname.startsWith('/app') ? '/app' : '/vendas'
      return await caches.match(fallbackPath) ?? response
    }).catch(async () => {
      const fallbackPath = url.pathname.startsWith('/app') ? '/app' : '/vendas'
      return await caches.match(fallbackPath) ?? Response.error()
    }))
    return
  }

  event.respondWith((async () => {
    const cached = await caches.match(request)
    if (cached) return cached
    const response = await fetch(request)
    if (response.ok) {
      const cache = await caches.open(cacheName)
      await cache.put(request, response.clone())
    }
    return response
  })())
})
