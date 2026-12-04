import {
  adminRoutes,
  canCreateAccount,
  canManageAccount,
  listAccounts,
} from '../admin-store.js'
import {
  escapeHtml,
  formatDate,
  formatNumber,
  mountAdminLayout,
  renderPagination,
  roleText,
  statusBadge,
} from '../admin-ui.js'

const { main, level, base } = mountAdminLayout({ active: 'accounts' })
const accounts = listAccounts()
const pageSize = 5
const filters = {
  q: '',
  rol: '',
  nivel: '',
  estado: '',
}
let page = 1
const deleted = new URLSearchParams(location.search).get('deleted') === '1'

const levelNotes = {
  soporte: 'Con nivel soporte solo puedes consultar las cuentas.',
  moderador:
    'Con nivel moderador puedes ver todas las cuentas, y editar y bloquear las de clientes. Las cuentas administrador las ves en solo lectura: las gestiona un administrador super.',
  super: 'Con nivel super puedes gestionar cuentas cliente y administrador.',
}

const createButton =
  canCreateAccount(level) ?
    adminRoutes.accountCreate ?
      `<a class="admin-button admin-button--primary" href="${base}${adminRoutes.accountCreate}">Crear cuenta</a>`
    : '<button class="admin-button admin-button--primary" type="button" disabled title="Disponible próximamente">Crear cuenta</button>'
  : ''

main.innerHTML = `
  ${deleted ? '<p class="admin-toast" role="status">Cuenta eliminada.</p>' : ''}
  <div class="admin-heading">
    <div>
      <h1>Cuentas</h1>
      <p class="admin-subtitle">${levelNotes[level]}</p>
    </div>
    ${createButton}
  </div>

  <form class="admin-filters" id="account-filters">
    <label>
      Buscar por nombre o correo
      <input id="account-q" type="search" placeholder="Nombre o correo" autocomplete="off" />
    </label>
    <label>
      Rol
      <select id="account-role">
        <option value="">Todos</option>
        <option value="cliente">Cliente</option>
        <option value="administrador">Administrador</option>
      </select>
    </label>
    <label>
      Nivel
      <select id="account-level">
        <option value="">Todos</option>
        <option value="soporte">Soporte</option>
        <option value="moderador">Moderador</option>
        <option value="super">Super</option>
      </select>
    </label>
    <label>
      Bloqueo
      <select id="account-state">
        <option value="">Todos</option>
        <option value="activa">Activa</option>
        <option value="bloqueada">Bloqueada</option>
        <option value="temporal">Bloqueo temporal</option>
      </select>
    </label>
  </form>

  <div class="admin-filter-actions">
    <button class="admin-button" type="button" id="clear-filters">Quitar filtros</button>
  </div>

  <div id="accounts-table" class="admin-table-wrap"></div>
  <div id="accounts-empty" class="admin-empty" hidden></div>
  <nav id="accounts-pagination" class="admin-pagination" aria-label="Paginación de cuentas"></nav>`

const query = main.querySelector('#account-q')
const role = main.querySelector('#account-role')
const accountLevel = main.querySelector('#account-level')
const state = main.querySelector('#account-state')
const clearButton = main.querySelector('#clear-filters')
const tableContainer = main.querySelector('#accounts-table')
const emptyContainer = main.querySelector('#accounts-empty')
const pagination = main.querySelector('#accounts-pagination')
const filterForm = main.querySelector('#account-filters')

filterForm.addEventListener('submit', (event) => {
  event.preventDefault()
})

function filteredAccounts() {
  const queryValue = filters.q.trim().toLowerCase()
  return accounts
    .filter((account) => {
      if (
        queryValue &&
        !`${account.nombre} ${account.correo}`
          .toLowerCase()
          .includes(queryValue)
      ) {
        return false
      }
      if (filters.rol && account.rol !== filters.rol) return false
      if (
        filters.nivel &&
        (account.rol !== 'administrador' || account.nivel !== filters.nivel)
      ) {
        return false
      }
      if (filters.estado && account.estado !== filters.estado) return false
      return true
    })
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
}

function viewAction(account) {
  if (!adminRoutes.accountDetail) {
    return '<button class="admin-action" type="button" disabled title="Disponible próximamente">Ver</button>'
  }
  return `<a class="admin-action" href="${base}${adminRoutes.accountDetail}?id=${account.id}">Ver</a>`
}

function editAction(account) {
  if (!adminRoutes.accountEdit) {
    return '<button class="admin-action" type="button" disabled title="Disponible próximamente">Editar</button>'
  }
  return `<a class="admin-action" href="${base}${adminRoutes.accountEdit}?id=${account.id}">Editar</a>`
}

function blockAction(account) {
  const label = account.estado === 'bloqueada' ? 'Desbloquear' : 'Bloquear'
  return `<a class="admin-action" href="${base}accounts/detail/?id=${account.id}&action=block">${label}</a>`
}

function actionsFor(account) {
  const canManage = canManageAccount(level, account)
  const actions = [viewAction(account)]

  if (canManage) {
    actions.push(editAction(account), blockAction(account))
  } else if (account.rol === 'administrador' && level !== 'soporte') {
    actions.push('<span class="admin-readonly">Solo lectura</span>')
  }

  return `<div class="admin-actions">${actions.join('')}</div>`
}

function accountRow(account) {
  const score = account.puntaje == null ? '—' : formatNumber(account.puntaje)
  return `
    <tr>
      <td data-label="Cuenta">
        <span class="admin-account-cell">
          <strong>${escapeHtml(account.nombre)}</strong>
          <span class="admin-cell-meta">${escapeHtml(account.correo)} · Registro ${formatDate(account.fecha_registro)}</span>
        </span>
      </td>
      <td data-label="Rol y nivel">${roleText(account)}</td>
      <td data-label="Estado">${statusBadge(account).outerHTML}</td>
      <td data-label="Puntaje">${score}</td>
      <td data-label="Acciones">${actionsFor(account)}</td>
    </tr>`
}

function renderEmpty() {
  const hasFilters = filters.q || filters.rol || filters.nivel || filters.estado
  emptyContainer.innerHTML = `
    <h2>${hasFilters ? 'Sin resultados' : 'No hay cuentas registradas'}</h2>
    <p>${
      hasFilters ?
        'No hay cuentas que coincidan con los filtros.'
      : 'Todavía no hay cuentas para mostrar.'
    }</p>
    ${
      hasFilters ?
        '<button class="admin-button" type="button" id="empty-clear">Quitar filtros</button>'
      : ''
    }`
  emptyContainer
    .querySelector('#empty-clear')
    ?.addEventListener('click', () => {
      clearFilters()
    })
}

function renderRows() {
  const filtered = filteredAccounts()
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  if (page > totalPages) page = totalPages

  if (!filtered.length) {
    tableContainer.hidden = true
    emptyContainer.hidden = false
    pagination.hidden = true
    renderEmpty()
    return
  }

  emptyContainer.hidden = true
  tableContainer.hidden = false
  const start = (page - 1) * pageSize
  const visible = filtered.slice(start, start + pageSize)

  tableContainer.innerHTML = `
    <table class="admin-table">
      <caption class="admin-sr-only">Cuentas registradas</caption>
      <thead>
        <tr>
          <th scope="col">Cuenta</th>
          <th scope="col">Rol y nivel</th>
          <th scope="col">Estado</th>
          <th scope="col">Puntaje</th>
          <th scope="col">Acciones</th>
        </tr>
      </thead>
      <tbody>${visible.map(accountRow).join('')}</tbody>
    </table>`

  renderPagination(pagination, {
    page,
    totalPages,
    total: filtered.length,
    pageSize,
    onChange: (nextPage) => {
      page = nextPage
      renderRows()
      pagination.querySelector('button')?.focus()
    },
  })
}

function clearFilters() {
  filters.q = ''
  filters.rol = ''
  filters.nivel = ''
  filters.estado = ''
  query.value = ''
  role.value = ''
  accountLevel.value = ''
  state.value = ''
  page = 1
  renderRows()
}

query.addEventListener('input', () => {
  filters.q = query.value
  page = 1
  renderRows()
})
role.addEventListener('change', () => {
  filters.rol = role.value
  page = 1
  renderRows()
})
accountLevel.addEventListener('change', () => {
  filters.nivel = accountLevel.value
  page = 1
  renderRows()
})
state.addEventListener('change', () => {
  filters.estado = state.value
  page = 1
  renderRows()
})
clearButton.addEventListener('click', clearFilters)

renderRows()
