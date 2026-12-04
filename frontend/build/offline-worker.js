// The build prepends the list and version of the contingency resources.
const cachePrefix = `focusstrike-contingency:${self.registration.scope}:`
const cacheName = cachePrefix + version
const scope = new URL(self.registration.scope)
const offlinePage = new URL('offline/index.html', scope)
const offlineDirectory = new URL('offline/', scope)
const resources = new Set(files.map((file) => new URL(file, scope).href))

const clientPages = new Map(
  ['', 'home/', 'agenda/', 'metas/', 'metas/nueva/', 'subgoal/', 'pomodoro/']
    .flatMap((page) => [page, page + 'index.html'])
    .map((page) => [new URL(page, scope).pathname, page.startsWith('agenda/')]),
)

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) =>
        cache.addAll(
          [...resources].map((url) => new Request(url, { cache: 'reload' })),
        ),
      ),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys()
      await Promise.all(
        names
          .filter((name) => name.startsWith(cachePrefix) && name !== cacheName)
          .map((name) => caches.delete(name)),
      )
      await self.clients.claim()
    })(),
  )
})

async function fromContingencyCache(request) {
  const cache = await caches.open(cacheName)
  return (await cache.match(request)) ?? fetch(request)
}

async function navigate(request, returnToAgenda) {
  try {
    return await fetch(request)
  } catch {
    const fallback = new URL(offlinePage)
    if (returnToAgenda) fallback.searchParams.set('volver', 'agenda')
    return Response.redirect(fallback)
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== scope.origin) return

  if (request.mode === 'navigate') {
    if (
      [offlinePage.pathname, offlineDirectory.pathname].includes(url.pathname)
    ) {
      event.respondWith(fromContingencyCache(offlinePage))
    } else if (clientPages.has(url.pathname)) {
      event.respondWith(navigate(request, clientPages.get(url.pathname)))
    }
    return
  }

  if (
    !resources.has(url.href) ||
    !['script', 'style', 'image'].includes(request.destination)
  )
    return
  if (!request.referrer) return

  const referrer = new URL(request.referrer)
  const fromOfflinePage =
    referrer.origin === scope.origin &&
    [offlinePage.pathname, offlineDirectory.pathname].includes(
      referrer.pathname,
    )
  if (fromOfflinePage || resources.has(referrer.href)) {
    event.respondWith(fromContingencyCache(request))
  }
})
