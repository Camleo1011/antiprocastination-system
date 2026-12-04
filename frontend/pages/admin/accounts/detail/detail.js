import {
  adminRoutes,
  canManageAccount,
  changeAccountLevel,
  changeAccountRole,
  deleteAccount,
  getAccount,
  isCurrentAdmin,
  isLastSuper,
  levelOrder,
  levels,
  setAccountState,
} from '../../admin-store.js'
import { openDialog } from '../../admin-dialog.js'
import {
  escapeHtml,
  formatDate,
  formatNumber,
  formatTime,
  mountAdminLayout,
  showToast,
  statusBadge,
} from '../../admin-ui.js'

const params = new URLSearchParams(location.search)
const id = params.get('id')
const created = params.get('created') === '1'
const updated = params.get('updated') === '1'
let pendingAction = params.get('action')
const { main, level, base } = mountAdminLayout({
  active: 'accounts',
  base: '../../',
})

function codeMessage(code) {
  const messages = {
    ULTIMO_SUPER: 'No puedes dejar el sistema sin administrador super activo.',
    AUTO_BLOQUEO: 'No puedes bloquear tu propia cuenta desde la demo.',
    AUTO_MODIFICACION:
      'No puedes cambiar el rol o el nivel de tu propia cuenta desde la demo.',
    AUTOELIMINACION: 'No puedes eliminar tu propia cuenta.',
    CUENTA_CON_DATOS: 'La cuenta tiene datos: el rol no se puede cambiar.',
    CONFIRMACION_REQUERIDA: 'Confirma la acción para continuar.',
    CIERRE_ADMIN_NO_PROCEDE:
      'La evaluación ya se resolvió o la submeta ya está cerrada.',
    RECURSO_NO_ENCONTRADO: 'No encontramos la cuenta.',
  }
  return messages[code] ?? 'No se pudo completar la acción.'
}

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

function editAction(account) {
  if (!adminRoutes.accountEdit) {
    return actionRow('Editar', 'Disponible próximamente.')
  }
  return `
    <div class="admin-action-row">
      <a class="admin-button" href="${base}${adminRoutes.accountEdit}?id=${account.id}">Editar</a>
    </div>`
}

function blockAction(account) {
  const blocking = account.estado !== 'bloqueada'
  const label = blocking ? 'Bloquear' : 'Desbloquear'

  if (blocking && isLastSuper(account)) {
    return actionRow(label, 'No puedes bloquear al único super activo.')
  }
  if (blocking && isCurrentAdmin(account)) {
    return actionRow(
      label,
      'No puedes bloquear tu propia cuenta desde la demo.',
    )
  }

  return `
    <div class="admin-action-row">
      <button class="admin-button" type="button" data-action="block">${label}</button>
    </div>`
}

function roleAction(account) {
  return `
    <div class="admin-action-row">
      <button class="admin-button" type="button" data-action="role">Cambiar rol</button>
    </div>`
}

function levelAction(account) {
  return `
    <div class="admin-action-row">
      <button class="admin-button" type="button" data-action="level">Cambiar nivel</button>
    </div>`
}

function deleteAction() {
  return `
    <div class="admin-action-row">
      <button class="admin-button" type="button" data-action="delete">Eliminar</button>
    </div>`
}

function actionsMarkup(account) {
  if (level === 'soporte') {
    return '<p class="admin-readonly-note">Solo lectura. Tu nivel no permite modificar cuentas.</p>'
  }

  if (!canManageAccount(level, account)) {
    return '<p class="admin-readonly-note">Solo lectura. Las cuentas administrador las gestiona un administrador super.</p>'
  }

  const rows = [editAction(account), blockAction(account)]

  if (level === 'super') {
    if (!account.tiene_datos) {
      if (isCurrentAdmin(account)) {
        rows.push(
          actionRow(
            'Cambiar rol',
            'No puedes cambiar el rol de tu propia cuenta desde la demo.',
          ),
        )
      } else {
        rows.push(roleAction(account))
      }
    }
    if (account.rol === 'administrador') {
      if (isCurrentAdmin(account)) {
        rows.push(
          actionRow(
            'Cambiar nivel',
            'No puedes cambiar el nivel de tu propia cuenta desde la demo.',
          ),
        )
      } else {
        rows.push(levelAction(account))
      }
    }
    if (isCurrentAdmin(account)) {
      rows.push(actionRow('Eliminar', 'No puedes eliminar tu propia cuenta.'))
    } else if (isLastSuper(account)) {
      rows.push(
        actionRow('Eliminar', 'No puedes eliminar al único super activo.'),
      )
    } else {
      rows.push(deleteAction(account))
    }
  }

  return `<div class="admin-actions-stack">${rows.join('')}</div>`
}

function openBlockDialog(account) {
  const blocking = account.estado !== 'bloqueada'
  const name = escapeHtml(account.nombre)
  const email = escapeHtml(account.correo)

  openDialog({
    title:
      blocking ?
        `¿Bloquear la cuenta de ${name}?`
      : `¿Desbloquear la cuenta de ${name}?`,
    description: `Cuenta: ${name} · ${email}`,
    body:
      blocking ?
        '<p class="admin-dialog-text">BLOQUEAR: se revocan sus sesiones activas y deja de aparecer en el ranking de clientes. Es un bloqueo administrativo, indefinido, independiente del bloqueo temporal automático por intentos fallidos. Solo un administrador puede desbloquearla.</p>'
      : '<p class="admin-dialog-text">DESBLOQUEAR: la cuenta podrá iniciar sesión y volverá a aparecer en el ranking de clientes.</p>',
    confirmLabel: blocking ? 'Bloquear cuenta' : 'Desbloquear cuenta',
    danger: blocking,
    onConfirm: async () => {
      const result = setAccountState(
        account.id,
        blocking ? 'bloqueada' : 'activa',
      )
      if (result.code) return { error: codeMessage(result.code) }
      render()
      showToast(blocking ? 'Cuenta bloqueada.' : 'Cuenta desbloqueada.')
    },
  })
}

function openRoleDialog(account) {
  const levelOptions = levelOrder
    .map(
      (key) =>
        `<option value="${key}"${key === account.nivel ? ' selected' : ''}>${levels[key].label}</option>`,
    )
    .join('')

  const dialog = openDialog({
    title: `Cambiar el rol de ${escapeHtml(account.nombre)}`,
    description: `Rol actual: ${roleLabel(account)}.`,
    body: `
      <div class="admin-field">
        <label for="role-target">Rol destino</label>
        <select id="role-target" name="rol">
          <option value="cliente"${account.rol === 'cliente' ? ' selected' : ''}>Cliente</option>
          <option value="administrador"${account.rol === 'administrador' ? ' selected' : ''}>Administrador</option>
        </select>
      </div>
      <div class="admin-field" id="role-level-field">
        <label for="role-level">Nivel de acceso</label>
        <select id="role-level" name="nivel">
          <option value="">Elige un nivel</option>
          ${levelOptions}
        </select>
      </div>
      <p class="admin-dialog-text">Se eliminarán los datos propios del rol anterior y se crearán los del nuevo con valores por defecto.</p>`,
    confirmLabel: 'Cambiar rol',
    focusCancel: false,
    onConfirm: async (data) => {
      if (data.rol === 'administrador' && !data.nivel) {
        return { error: 'Elige un nivel de acceso.' }
      }
      const result = changeAccountRole(account.id, data.rol, data.nivel)
      if (result.code) return { error: codeMessage(result.code) }
      render()
      showToast('Rol actualizado.')
    },
  })

  const role = dialog.querySelector('#role-target')
  const levelField = dialog.querySelector('#role-level-field')
  levelField.hidden = role.value !== 'administrador'
  role.addEventListener('change', () => {
    levelField.hidden = role.value !== 'administrador'
  })
}

function openLevelDialog(account) {
  const levelOptions = levelOrder
    .map(
      (key) =>
        `<option value="${key}"${key === account.nivel ? ' selected' : ''}>${levels[key].label}</option>`,
    )
    .join('')

  openDialog({
    title: `Cambiar el nivel de ${escapeHtml(account.nombre)}`,
    body: `
      <div class="admin-field">
        <label for="level-target">Nivel de acceso</label>
        <select id="level-target" name="nivel">
          <option value="">Elige un nivel</option>
          ${levelOptions}
        </select>
      </div>
      <p class="admin-dialog-text">
        Soporte: lectura de cuentas, evidencias y ranking.<br>
        Moderador: además crea, edita y bloquea clientes, ve métricas y Error persistente.<br>
        Super: además administra administradores y ve las métricas del LLM.
      </p>`,
    confirmLabel: 'Guardar nivel',
    focusCancel: false,
    onConfirm: async (data) => {
      if (!data.nivel) return { error: 'Elige un nivel de acceso.' }
      const result = changeAccountLevel(account.id, data.nivel)
      if (result.code) return { error: codeMessage(result.code) }
      render()
      showToast('Nivel actualizado.')
    },
  })
}

function openDeleteDialog(account) {
  openDialog({
    title: `¿Eliminar la cuenta de ${escapeHtml(account.nombre)}?`,
    body: `
      <p class="admin-dialog-text">
        Se borra en cascada: metas, submetas, evidencias y sus archivos; logros, días activos y puntaje. No se puede deshacer. Si la cuenta es de administrador, las submetas que cerró permanecen finalizadas.
      </p>
      <div class="admin-field">
        <label for="delete-email">Escribe el correo de la cuenta para confirmar</label>
        <input id="delete-email" name="correo" type="email" autocomplete="off" />
        <p class="admin-inline-help">${escapeHtml(account.correo)}</p>
      </div>
      <label class="admin-check">
        <input type="checkbox" name="confirmar" value="1" />
        Entiendo que no se puede deshacer
      </label>`,
    confirmLabel: 'Eliminar cuenta',
    danger: true,
    onConfirm: async (data) => {
      if (
        String(data.correo ?? '')
          .trim()
          .toLowerCase() !== account.correo.toLowerCase()
      ) {
        return { error: 'El correo no coincide.' }
      }
      if (data.confirmar !== '1') {
        return { error: 'Marca la casilla para continuar.' }
      }
      const result = deleteAccount(account.id)
      if (result.code) return { error: codeMessage(result.code) }
      location.href = `${base}accounts/?deleted=1`
    },
  })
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

function render() {
  const account = getAccount(id)
  if (!account) {
    renderNotFound()
    return
  }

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
          ${actionsMarkup(account)}
        </section>
      </aside>
    </div>`

  main
    .querySelector('[data-action="block"]')
    ?.addEventListener('click', () => openBlockDialog(account))
  main
    .querySelector('[data-action="role"]')
    ?.addEventListener('click', () => openRoleDialog(account))
  main
    .querySelector('[data-action="level"]')
    ?.addEventListener('click', () => openLevelDialog(account))
  main
    .querySelector('[data-action="delete"]')
    ?.addEventListener('click', () => openDeleteDialog(account))

  if (pendingAction === 'block') {
    pendingAction = null
    const blocking = account.estado !== 'bloqueada'
    const guarded =
      blocking && (isLastSuper(account) || isCurrentAdmin(account))
    if (!guarded) openBlockDialog(account)
  }
}

render()
