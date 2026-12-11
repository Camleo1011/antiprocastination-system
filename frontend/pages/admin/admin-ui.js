import {
  adminRoutes,
  canViewEvidences,
  canViewMetrics,
  canViewPersistentErrors,
  getAdminLevel,
  levelOrder,
  levels,
  setAdminLevel,
} from './admin-store.js'

const icons = {
  panel: '<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>',
  accounts:
    '<path d="M12 4a4 4 0 100 8 4 4 0 000-8z"/><path d="M4.5 20a7.5 7.5 0 0115 0"/>',
  evidences: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/>',
  ranking:
    '<path d="M8 4h8v6a4 4 0 01-8 0z"/><path d="M8 6H4v2a3 3 0 003 3M16 6h4v2a3 3 0 01-3 3"/><path d="M12 14v4M8 20h8"/>',
  metrics: '<path d="M4 6h16v14H4z"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  errors:
    '<path d="M12 3.5L2.8 19.5h18.4z"/><path d="M12 10v4.5"/><path d="M12 17.2v.1"/>',
}

function icon(name) {
  return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] ?? ''}</svg>`
}

export function escapeHtml(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character],
  )
}

export function formatNumber(value) {
  return new Intl.NumberFormat('es-CO').format(value ?? 0)
}

export function formatDate(value) {
  if (!value) return '—'
  const [year, month, day] = value.slice(0, 10).split('-')
  return `${day}/${month}/${year}`
}

export function formatTime(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('es-CO', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(value))
}

let toastTimer

export function showToast(message) {
  const main = document.querySelector('#admin-main')
  if (!main) return
  let toast = main.querySelector('#admin-toast')
  if (!toast) {
    toast = document.createElement('p')
    toast.id = 'admin-toast'
    toast.className = 'admin-toast'
    toast.setAttribute('role', 'status')
    main.prepend(toast)
  }
  toast.textContent = message
  toast.hidden = false
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toast.hidden = true
  }, 8000)
}

const stateConfig = {
  activa: {
    label: 'Activa',
    icon: '✓',
    className: 'admin-badge--done',
  },
  bloqueada: {
    label: 'Bloqueada por un administrador',
    icon: '⊘',
    className: 'admin-badge--danger',
  },
  temporal: {
    label: 'Bloqueo temporal',
    icon: '◷',
    className: 'admin-badge--warning',
  },
}

export function statusBadge(account) {
  const config = stateConfig[account.estado] ?? stateConfig.activa
  const text =
    account.estado === 'temporal' && account.bloqueo_temporal_hasta ?
      `Bloqueo temporal hasta las ${formatTime(account.bloqueo_temporal_hasta)}`
    : config.label
  const badge = document.createElement('span')
  badge.className = `admin-badge ${config.className}`
  const glyph = document.createElement('span')
  glyph.textContent = config.icon
  glyph.setAttribute('aria-hidden', 'true')
  badge.append(glyph, text)
  return badge
}

export function roleText(account) {
  if (account.rol === 'cliente') return 'Cliente'
  return `Administrador · Nivel ${levels[account.nivel]?.label ?? '—'}`
}

export function actionButton(label, href, reason = 'Disponible próximamente') {
  if (href) {
    const link = document.createElement('a')
    link.className = 'admin-action'
    link.href = href
    link.textContent = label
    return link
  }
  const button = document.createElement('button')
  button.className = 'admin-action'
  button.type = 'button'
  button.disabled = true
  button.textContent = label
  if (reason) button.title = reason
  return button
}

export function renderPagination(
  container,
  { page, totalPages, total, pageSize, onChange },
) {
  container.replaceChildren()
  if (totalPages <= 1) {
    container.hidden = true
    return
  }

  container.hidden = false
  const start = (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, total)

  const previous = document.createElement('button')
  previous.type = 'button'
  previous.className = 'admin-button'
  previous.textContent = 'Anterior'
  previous.disabled = page === 1
  previous.addEventListener('click', () => onChange(page - 1))

  const status = document.createElement('span')
  status.className = 'admin-pagination-status'
  status.textContent = `Página ${page} de ${totalPages}`

  const count = document.createElement('span')
  count.className = 'admin-pagination-count'
  count.textContent = `Mostrando ${start}–${end} de ${total}`

  const next = document.createElement('button')
  next.type = 'button'
  next.className = 'admin-button'
  next.textContent = 'Siguiente'
  next.disabled = page === totalPages
  next.addEventListener('click', () => onChange(page + 1))

  container.append(previous, status, count, next)
}

function navItem({ key, label, iconName, path, active }) {
  if (!path) {
    return `
      <span class="admin-nav-item is-disabled" aria-disabled="true" title="Disponible próximamente">
        ${icon(iconName)}
        <span>${label}</span>
        <span class="admin-nav-soon">Pronto</span>
      </span>`
  }

  const current = key === active ? ' aria-current="page"' : ''
  return `
    <a class="admin-nav-item${key === active ? ' is-active' : ''}" href="${path}"${current}>
      ${icon(iconName)}
      <span>${label}</span>
    </a>`
}

export function mountAdminLayout({ active, base: explicitBase }) {
  const level = getAdminLevel()
  const base = explicitBase ?? (active === 'panel' ? './' : '../')
  const app = document.querySelector('#admin-app')
  const items = [
    {
      key: 'panel',
      label: 'Panel',
      iconName: 'panel',
      path: base,
    },
    {
      key: 'accounts',
      label: 'Cuentas',
      iconName: 'accounts',
      path: `${base}accounts/`,
    },
    {
      key: 'ranking',
      label: 'Ranking',
      iconName: 'ranking',
      path: `${base}ranking/`,
    },
  ]

  if (canViewEvidences(level)) {
    items.splice(2, 0, {
      key: 'evidences',
      label: 'Evidencias',
      iconName: 'evidences',
      path: `${base}${adminRoutes.evidences}`,
    })
  }

  if (canViewMetrics(level)) {
    items.push({
      key: 'metrics',
      label: 'Métricas',
      iconName: 'metrics',
      path: `${base}metrics/`,
    })
  }

  if (canViewPersistentErrors(level)) {
    items.push({
      key: 'persistentErrors',
      label: 'Error persistente',
      iconName: 'errors',
      path:
        adminRoutes.persistentErrors ?
          `${base}${adminRoutes.persistentErrors}`
        : null,
    })
  }

  app.innerHTML = `
    <a class="admin-skip-link" href="#admin-main">Saltar al contenido principal</a>
    <div class="admin-shell">
      <aside class="admin-sidebar" id="admin-sidebar" aria-label="Administración">
        <a class="admin-brand" href="${base}">
          <span class="admin-brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 3a9 9 0 100 18 9 9 0 000-18z"/>
              <path d="M12 8a4 4 0 100 8 4 4 0 000-8z"/>
              <path d="M12 12v.1"/>
            </svg>
          </span>
          FocusStrike
        </a>
        <nav class="admin-nav" aria-label="Secciones de administración">
          ${items.map((item) => navItem({ ...item, active })).join('')}
        </nav>
      </aside>
      <div class="admin-content">
        <header class="admin-topbar">
          <button class="admin-menu-toggle" type="button" id="admin-menu-toggle" aria-controls="admin-sidebar" aria-expanded="false">
            <span aria-hidden="true">☰</span> Menú
          </button>
          <span class="admin-topbar-title">Administración</span>
          <span class="admin-level-badge">Nivel ${levels[level].label.toLowerCase()}</span>
          <label class="admin-level-control" for="admin-level">
            Ver como
            <select id="admin-level" aria-label="Nivel de administración">
              ${levelOrder
                .map(
                  (key) =>
                    `<option value="${key}"${key === level ? ' selected' : ''}>${levels[key].label}</option>`,
                )
                .join('')}
            </select>
          </label>
          <div class="header-actions">
            <theme-switch></theme-switch>
            <span class="header-avatar" role="img" aria-label="Cuenta de administración">A</span>
          </div>
        </header>
        <main id="admin-main" class="admin-main" tabindex="-1"></main>
      </div>
    </div>
    <div class="admin-scrim" id="admin-scrim" hidden></div>`

  const sidebar = app.querySelector('#admin-sidebar')
  const toggle = app.querySelector('#admin-menu-toggle')
  const scrim = app.querySelector('#admin-scrim')
  const skipLink = app.querySelector('.admin-skip-link')
  const content = app.querySelector('.admin-content')
  const levelSelect = app.querySelector('#admin-level')
  const mobileLayout = window.matchMedia('(max-width: 1024px)')
  const links = sidebar.querySelectorAll('a[href]')
  const firstLink = links[0]
  const lastLink = links[links.length - 1]

  function setMenuOpen(open) {
    const restoreFocus =
      !open &&
      mobileLayout.matches &&
      (sidebar.classList.contains('is-open') ||
        sidebar.contains(document.activeElement))

    sidebar.classList.toggle('is-open', open)
    sidebar.inert = mobileLayout.matches && !open
    skipLink.inert = open
    content.inert = open
    scrim.hidden = !open
    toggle.setAttribute('aria-expanded', String(open))
    if (open) firstLink.focus()
    if (restoreFocus) toggle.focus()
  }

  toggle.addEventListener('click', () => {
    if (mobileLayout.matches) {
      setMenuOpen(!sidebar.classList.contains('is-open'))
    }
  })
  scrim.addEventListener('click', () => setMenuOpen(false))
  mobileLayout.addEventListener('change', () => setMenuOpen(false))
  setMenuOpen(false)

  document.addEventListener('keydown', (event) => {
    if (!sidebar.classList.contains('is-open')) return

    if (event.key === 'Escape') {
      event.preventDefault()
      setMenuOpen(false)
    }

    if (event.key === 'Tab') {
      const focused = document.activeElement
      const boundary = event.shiftKey ? firstLink : lastLink
      if (focused === boundary || !sidebar.contains(focused)) {
        event.preventDefault()
        const next = event.shiftKey ? lastLink : firstLink
        next.focus()
      }
    }
  })

  levelSelect.addEventListener('change', () => {
    setAdminLevel(levelSelect.value)
    location.reload()
  })

  return {
    main: app.querySelector('#admin-main'),
    level,
    base,
  }
}
