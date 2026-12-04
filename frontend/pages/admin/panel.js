import {
  adminRoutes,
  canViewEvidences,
  canViewLlm,
  canViewMetrics,
  canViewPersistentErrors,
  getAppMetrics,
  getPersistentErrorCount,
  levels,
} from './admin-store.js'
import { formatNumber, mountAdminLayout } from './admin-ui.js'

const { main, level, base } = mountAdminLayout({ active: 'panel' })
const metrics = getAppMetrics()
const errors = getPersistentErrorCount()
const canMetrics = canViewMetrics(level)
const canErrors = canViewPersistentErrors(level)
const canLlm = canViewLlm(level)

function shortcut({ title, text, href, action }) {
  if (!href) {
    return `
      <div class="admin-shortcut is-disabled" aria-disabled="true">
        <h2>${title}</h2>
        <p>${text}</p>
        <span class="admin-shortcut-action">Disponible próximamente</span>
      </div>`
  }
  return `
    <a class="admin-shortcut" href="${href}">
      <h2>${title}</h2>
      <p>${text}</p>
      <span class="admin-shortcut-action">${action}</span>
    </a>`
}

const errorRoute =
  adminRoutes.persistentErrors ? `${base}${adminRoutes.persistentErrors}` : null
const llmRoute =
  adminRoutes.llmMetrics ? `${base}${adminRoutes.llmMetrics}` : null

main.innerHTML = `
  <h1>Panel de administración</h1>
  <p class="admin-subtitle">
    Tu nivel de acceso: <strong>${levels[level].label}</strong>.
  </p>

  ${
    canMetrics ?
      `<section class="admin-metrics" aria-label="Indicadores de la plataforma">
        <div class="admin-metric-card">
          <h2>Usuarios</h2>
          <strong>${formatNumber(metrics.usuarios)}</strong>
        </div>
        <div class="admin-metric-card">
          <h2>Metas</h2>
          <strong>${formatNumber(metrics.metas)}</strong>
        </div>
        <div class="admin-metric-card">
          <h2>Evidencias evaluadas</h2>
          <strong>${formatNumber(metrics.evidencias)}</strong>
        </div>
        <div class="admin-metric-card">
          <h2>En Error persistente</h2>
          <strong>${formatNumber(errors)}</strong>
        </div>
      </section>`
    : ''
  }

  ${
    canErrors && errors ?
      `<div class="admin-alert" role="status">
        <div>
          <h2>Requiere tu atención</h2>
          <p>Hay ${formatNumber(errors)} evaluaciones con 48 h o más en Error persistente. Revísalas para cerrar las submetas.</p>
        </div>
        ${
          errorRoute ?
            `<a class="admin-button" href="${errorRoute}">Abrir lista</a>`
          : `<button class="admin-button" type="button" disabled title="Disponible próximamente">Abrir lista</button>`
        }
      </div>`
    : ''
  }

  <section class="admin-shortcuts" aria-label="Accesos rápidos">
    ${shortcut({
      title: 'Cuentas',
      text: 'Ver y gestionar clientes.',
      href: `${base}accounts/`,
      action: 'Abrir cuentas',
    })}
    ${
      canViewEvidences(level) ?
        shortcut({
          title: 'Evidencias',
          text: 'Consulta de envíos.',
          href: `${base}${adminRoutes.evidences}`,
          action: 'Abrir evidencias',
        })
      : ''
    }
    ${shortcut({
      title: 'Ranking',
      text: 'Todas las cuentas cliente.',
      href: `${base}ranking/`,
      action: 'Abrir ranking',
    })}
    ${
      canErrors ?
        shortcut({
          title: 'Error persistente',
          text: `${formatNumber(errors)} evaluaciones pendientes.`,
          href: errorRoute,
          action: 'Abrir lista',
        })
      : ''
    }
    ${
      canMetrics ?
        shortcut({
          title: 'Métricas',
          text: 'Uso de la aplicación.',
          href: `${base}metrics/`,
          action: 'Abrir métricas',
        })
      : ''
    }
    ${
      canLlm ?
        shortcut({
          title: 'Métricas del LLM',
          text: 'Llamadas, tokens y costo del proveedor de IA.',
          href: llmRoute,
          action: 'Abrir métricas',
        })
      : ''
    }
  </section>`
