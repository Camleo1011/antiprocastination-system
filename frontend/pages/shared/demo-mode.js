const DEMO_KEY = 'focusstrike:demo'

export function isDemo() {
  try {
    return sessionStorage.getItem(DEMO_KEY) === '1'
  } catch {
    return false
  }
}

export function startDemo() {
  try {
    sessionStorage.setItem(DEMO_KEY, '1')
  } catch {}
}

export function exitDemo() {
  try {
    sessionStorage.removeItem(DEMO_KEY)
  } catch {}
}

function ensureStyles() {
  if (document.querySelector('#demo-mode-styles')) return
  const style = document.createElement('style')
  style.id = 'demo-mode-styles'
  style.textContent = `
    .demo-admin-link,
    .demo-exit-link {
      white-space: nowrap;
    }

    @media (max-width: 900px) {
      .main-nav[data-demo-links='true'] {
        grid-template-columns: repeat(7, minmax(0, 1fr));
      }

      .main-nav[data-demo-links='true'] > * {
        font-size: 0.625rem;
        padding-inline: 2px;
      }

      .app-nav,
      .client-nav,
      .goals-header nav {
        flex-wrap: wrap;
      }
    }
  `
  document.head.append(style)
}

export function mountDemoLinks(nav, root) {
  if (!nav || !isDemo() || nav.querySelector('.demo-admin-link')) return

  ensureStyles()

  const admin = document.createElement('a')
  admin.className = 'demo-admin-link'
  admin.href = `${root}admin/`
  admin.textContent = 'Admin'
  admin.title = 'Administración'
  admin.setAttribute('aria-label', 'Administración')

  const exit = document.createElement('a')
  exit.className = 'demo-exit-link'
  exit.href = `${root}login/`
  exit.textContent = 'Salir'
  exit.title = 'Salir del modo demo'
  exit.setAttribute('aria-label', 'Salir del modo demo')
  exit.addEventListener('click', () => exitDemo())

  nav.append(admin, exit)
  nav.dataset.demoLinks = 'true'
}
