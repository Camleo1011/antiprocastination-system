import { getAdminRanking } from '../admin-store.js'
import {
  escapeHtml,
  formatNumber,
  mountAdminLayout,
  renderPagination,
} from '../admin-ui.js'

const { main } = mountAdminLayout({ active: 'ranking' })
const ranking = getAdminRanking()
const pageSize = 10
let page = 1

function stateBadge(account) {
  if (account.estado === 'bloqueada') {
    return '<span class="admin-badge admin-badge--danger"><span aria-hidden="true">⊘</span>Bloqueada</span>'
  }
  if (account.estado === 'temporal') {
    return '<span class="admin-badge admin-badge--warning"><span aria-hidden="true">◷</span>Bloqueo temporal</span>'
  }
  return '<span class="admin-badge admin-badge--done"><span aria-hidden="true">✓</span>Activa</span>'
}

main.innerHTML = `
  <div class="admin-heading">
    <div>
      <h1>Ranking de administración</h1>
      <p class="admin-subtitle">
        Incluye todas las cuentas cliente, también las bloqueadas. A diferencia del ranking de clientes, aquí se muestra el estado de cada cuenta.
      </p>
    </div>
  </div>
  <div id="ranking-table" class="admin-table-wrap"></div>
  <div id="ranking-empty" class="admin-empty" hidden>
    <h2>No hay cuentas cliente</h2>
    <p>Todavía no hay cuentas cliente para mostrar.</p>
  </div>
  <nav id="ranking-pagination" class="admin-pagination" aria-label="Paginación del ranking"></nav>`

const tableContainer = main.querySelector('#ranking-table')
const emptyContainer = main.querySelector('#ranking-empty')
const pagination = main.querySelector('#ranking-pagination')

function renderRows() {
  const totalPages = Math.max(1, Math.ceil(ranking.length / pageSize))
  if (page > totalPages) page = totalPages

  if (!ranking.length) {
    tableContainer.hidden = true
    emptyContainer.hidden = false
    pagination.hidden = true
    return
  }

  emptyContainer.hidden = true
  tableContainer.hidden = false
  const start = (page - 1) * pageSize
  const visible = ranking.slice(start, start + pageSize)

  tableContainer.innerHTML = `
    <table class="admin-table">
      <caption class="admin-sr-only">Ranking de cuentas cliente</caption>
      <thead>
        <tr>
          <th scope="col">Posición</th>
          <th scope="col">Nombre</th>
          <th scope="col">Puntaje</th>
          <th scope="col">Estado</th>
        </tr>
      </thead>
      <tbody>
        ${visible
          .map(
            (account) => `
          <tr>
            <td data-label="Posición"><strong>${account.posicion}</strong></td>
            <td data-label="Nombre">${escapeHtml(account.nombre)}</td>
            <td data-label="Puntaje">${formatNumber(account.puntaje)}</td>
            <td data-label="Estado">${stateBadge(account)}</td>
          </tr>`,
          )
          .join('')}
      </tbody>
    </table>`

  renderPagination(pagination, {
    page,
    totalPages,
    total: ranking.length,
    pageSize,
    onChange: (nextPage) => {
      page = nextPage
      renderRows()
    },
  })
}

renderRows()
