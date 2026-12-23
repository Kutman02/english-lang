// Офлайн-режим: страница берётся из сети, а без неё — из кеша.
// Файлы в /assets/ содержат хеш в имени и не меняются, поэтому сначала кеш.
const CACHE = 'english-lang-v2'

const precache = async () => {
  const cache = await caches.open(CACHE)
  const response = await fetch('/', { cache: 'no-cache' })
  const html = await response.clone().text()
  await cache.put('/', response)

  const assets = [...html.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map((match) => match[1])
  await cache.addAll(assets)

  // Шрифты упомянуты только в CSS.
  for (const path of assets.filter((asset) => asset.endsWith('.css'))) {
    const css = await (await cache.match(path)).text()
    const fonts = [...css.matchAll(/url\(["']?(\/assets\/[^"')]+)/g)].map((match) => match[1])
    await cache.addAll(fonts.filter((font) => /latin|cyrillic/.test(font)))
  }
}

self.addEventListener('install', (event) => {
  self.skipWaiting()
  event.waitUntil(precache())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            // waiter-trainer-* — кеш прежней версии приложения.
            .filter((name) => name !== CACHE && /^(english-lang|waiter-trainer)-/.test(name))
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

const save = async (key, response) => {
  if (response.ok) await (await caches.open(CACHE)).put(key, response.clone())
  return response
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    // Все адреса отдаёт один index.html, поэтому и копия в кеше одна.
    event.respondWith(
      fetch(request)
        .then((response) => save('/', response))
        .catch(async () => (await caches.match('/')) ?? Response.error()),
    )
    return
  }

  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(request).then(
        (cached) => cached ?? fetch(request).then((response) => save(request, response)),
      ),
    )
    return
  }

  event.respondWith(
    fetch(request)
      .then((response) => save(request, response))
      .catch(async () => (await caches.match(request)) ?? Response.error()),
  )
})
