import {
  adminRoutes,
  canManageAccount,
  getAccount,
  isLastSuper,
  levels,
} from '../../admin-store.js'
import {
  escapeHtml,
  formatDate,
  formatNumber,
  formatTime,
  mountAdminLayout,
  statusBadge,
} from '../../admin-ui.js'

const id = new URLSearchParams(location.search).get('id')
const created = new URLSearchParams(location.search).get('created') === '1'
const updated = new URLSearchParams(location.search).get('updated') === '1'
const { main, level, base } = mountAdminLayout({
  active: 'accounts',
  base: '../../',
})
const account = getAccount(id)

function roleLabel(value) {
  return value.rol === 'administrador' ? 'Administrador' : 'Cliente'
}

function levelLabel(value) {
  if (value.rol !== 'administrador' || !value.nivel) return '—'
  return levels[value.nivel]?.label ?? '—'
}

function dataText(value) {
  if (value) return 'Sí. La cuenta tiene datos; su rol no se puede cambiar.'
  return 'No. La cuenta no tiene datos; el rol solo puede cambiarlo un super.'
}

function actionRow(label, reason) {
  return `
    <div class="admin-action-row">
      <button class="admin-button" type="button" disabled title="${escapeHtml(reason)}">
        ${escapeHtml(label)}
      </button>
      <p class="admin-action-reason">${escapeHtml(reason)}</p>
    </div>`
}

function editAction() {
  if (!adminRoutes.accountEdit) {
    return actionRow('Editar', 'Disponible próximamente (P3).')
  }
  return `
    <div class="admin-action-row">
      <a class="admin-button" href="${base}${adminRoutes.accountEdit}?id=${account.id}">Editar</a>
    </div>`
}

function actionsMarkup() {
  if (level === 'soporte') {
    return '<p class="admin-readonly-note">Solo lectura. Tu nivel no permite modificar cuentas.</p>'
  }

  if (!canManageAccount(level, account)) {
    return '<p class="admin-readonly-note">Solo lectura. Las cuentas administrador las gestiona un administrador super.</p>'
  }

  const rows = [editAction()]
  const blockLabel = account.estado === 'bloqueada' ? 'Desbloquear' : 'Bloquear'
  const blockReason =
    isLastSuper(account) ?
      'No puedes bloquear al único super activo.'
    : 'Disponible próximamente (P3).'
  rows.push(actionRow(blockLabel, blockReason))

  if (level === 'super') {
    if (!account.tiene_datos) {
      rows.push(actionRow('Cambiar rol', 'Disponible próximamente (P3).'))
    }
    if (account.rol === 'administrador') {
      rows.push(actionRow('Cambiar nivel', 'Disponible próximamente (P3).'))
    }
    const deleteReason =
      isLastSuper(account) ?
        'No puedes eliminar al único super activo.'
      : 'Disponible próximamente (P3).'
    rows.push(actionRow('Eliminar', deleteReason))
  }

  return `<div class="admin-actions-stack">${rows.join('')}</div>`
}

function renderNotFound() {
  main.innerHTML = `
    <a class="admin-back" href="${base}accounts/">‹ Volver a cuentas</a>
    <div class="admin-empty">
      <h1>No encontramos la cuenta</h1>
      <p>Puede que se haya eliminado o que el enlace no sea válido.</p>
      <a class="admin-button" href="${base}accounts/">Volver a cuentas</a>
    </div>`
}

if (!account) {
  renderNotFound()
} else {
  const score = account.puntaje == null ? '—' : formatNumber(account.puntaje)
  const temporal =
    account.estado === 'temporal' && account.bloqueo_temporal_hasta ?
      `Hasta las ${formatTime(account.bloqueo_temporal_hasta)}`
    : '—'
  const toastMessage =
    created ? 'Cuenta creada.'
    : updated ? 'Cuenta actualizada.'
    : ''

  main.innerHTML = `
    <a class="admin-back" href="${base}accounts/">‹ Volver a cuentas</a>
    ${
      toastMessage ?
        `<p class="admin-toast" role="status">${toastMessage}</p>`
      : ''
    }
    <div class="admin-account-header">
      <h1>${escapeHtml(account.nombre)}</h1>
      <span class="admin-badge admin-badge--neutral">${roleLabel(account)}</span>
      ${
        account.rol === 'administrador' ?
          `<span class="admin-badge admin-badge--info">Nivel ${escapeHtml(levelLabel(account).toLowerCase())}</span>`
        : ''
      }
      ${statusBadge(account).outerHTML}
    </div>

    <div class="admin-detail-grid">
      <div class="admin-detail-main">
        <section class="admin-card" aria-labelledby="account-data-title">
          <h2 id="account-data-title">Datos de la cuenta</h2>
          <dl class="admin-facts">
            <dt>Correo</dt>
            <dd>${escapeHtml(account.correo)}</dd>
            <dt>Rol</dt>
            <dd>${roleLabel(account)}</dd>
            <dt>Nivel</dt>
            <dd>${escapeHtml(levelLabel(account))}</dd>
            <dt>Estado</dt>
            <dd>${statusBadge(account).outerHTML}</dd>
            <dt>Bloqueo temporal</dt>
            <dd>${escapeHtml(temporal)}</dd>
            <dt>Puntaje</dt>
            <dd>${score}</dd>
            <dt>Zona horaria</dt>
            <dd>${escapeHtml(account.zona_horaria ?? 'America/Bogota')}</dd>
            <dt>Tiene datos</dt>
            <dd>${escapeHtml(dataText(account.tiene_datos))}</dd>
            <dt>Fecha de registro</dt>
            <dd>${formatDate(account.fecha_registro)}</dd>
          </dl>
          <p class="admin-note">
            Los datos de la cuenta no incluyen contraseña ni contadores de intentos.
          </p>
        </section>
      </div>

      <aside class="admin-detail-side">
        <section class="admin-card" aria-labelledby="account-actions-title">
          <h2 id="account-actions-title">Acciones</h2>
          ${actionsMarkup()}
        </section>
      </aside>
    </div>`
}
