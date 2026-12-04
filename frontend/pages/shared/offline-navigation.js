export function registerOfflineWorker(appRoot) {
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    navigator.serviceWorker
      .register(new URL('offline-worker.js', appRoot))
      .catch((error) => {
        console.warn('No se pudo preparar la pantalla de contingencia.', error)
      })
  }
}

export function enableOfflineContingency(rootPath, returnPage) {
  const appRoot = new URL(rootPath, location.href)
  registerOfflineWorker(appRoot)
  const fallback = new URL('offline/index.html', appRoot)
  if (returnPage) fallback.searchParams.set('volver', returnPage)

  function showOffline() {
    location.replace(fallback)
  }

  window.addEventListener('offline', showOffline)
  window.addEventListener('pageshow', () => {
    if (!navigator.onLine) showOffline()
  })
}
