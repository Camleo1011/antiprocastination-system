import {
  canViewPersistentErrors,
  listPersistentErrors,
} from '../admin-store.js'
import { escapeHtml, mountAdminLayout, renderPagination } from '../admin-ui.js'

const { main, level, base } = mountAdminLayout({
  active: 'persistentErrors',
})
const closed = new URLSearchParams(location.search).get('closed') === '1'
const records = listPersistentErrors()
const pageSize = 5
let page = 1
const dateTime = new Intl.DateTimeFormat('es-CO', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

if (!canViewPersistentErrors(level)) {
  main.innerHTML = `
    <a class="admin-back" href="${base}">‹ Panel</a>
    <div class="admin-denied" role="alert">
      <h1>Sección no disponible para tu nivel</h1>
      <p>Tu nivel de acceso no permite revisar evaluaciones en Error persistente.</p>
      <a class="admin-button" href="${base}">Volver al panel</a>
    </div>`
} else {
  main.innerHTML = `
    ${closed ? '<p class="admin-toast" role="status">Submeta cerrada por administración.</p>' : ''}
    <h1>Evaluaciones en Error persistente</h1>
    <p class="admin-subtitle">
      ${records.length} ${records.length === 1 ? 'evaluación lleva' : 'evaluaciones llevan'} 48 h o más en Error. Elige una para cerrar su submeta.
    </p>

    <div id="errors-table" class="admin-table-wrap"></div>
    <div id="errors-empty" class="admin-empty" hidden>
      <h2>No hay evaluaciones en Error persistente</h2>
      <p>Todas las evaluaciones están resueltas. Buen trabajo.</p>
    </div>
    <nav id="errors-pagination" class="admin-pagination" aria-label="Paginación de evaluaciones en error"></nav>
    <p class="admin-note">
      Un reintento fallido reinicia la cuenta de 48 h; la fila desaparece al resolverse.
    </p>`

  const table = main.querySelector('#errors-table')
  const empty = main.querySelector('#errors-empty')
  const pagination = main.querySelector('#errors-pagination')

  function renderRows() {
    const totalPages = Math.max(1, Math.ceil(records.length / pageSize))
    if (page > totalPages) page = totalPages

    if (!records.length) {
      table.hidden = true
      empty.hidden = false
      pagination.hidden = true
      return
    }

    empty.hidden = true
    table.hidden = false
    const start = (page - 1) * pageSize
    const visible = records.slice(start, start + pageSize)

    table.innerHTML = `
      <table class="admin-table">
        <caption class="admin-sr-only">Evaluaciones en Error persistente</caption>
        <thead>
          <tr>
            <th scope="col">Usuario</th>
            <th scope="col">Submeta</th>
            <th scope="col">En Error desde</th>
            <th scope="col">Horas</th>
            <th scope="col">Acciones</th>
          </tr>
        </thead>
        <tbody>
          ${visible
            .map(
              (record) => `
            <tr>
              <td data-label="Usuario">
                <strong>${escapeHtml(record.usuario)}</strong>
                <span class="admin-cell-meta">${escapeHtml(record.correo)}</span>
              </td>
              <td data-label="Submeta">
                <strong>${escapeHtml(record.submeta)}</strong>
                <span class="admin-cell-meta">${escapeHtml(record.meta)}</span>
              </td>
              <td data-label="En Error desde">${dateTime.format(new Date(record.error_desde))}</td>
              <td data-label="Horas"><strong>${record.horas} h</strong></td>
              <td data-label="Acciones">
                <a class="admin-action" href="./detail/?id=${record.id}">Elegir</a>
              </td>
            </tr>`,
            )
            .join('')}
        </tbody>
      </table>`

    renderPagination(pagination, {
      page,
      totalPages,
      total: records.length,
      pageSize,
      onChange: (nextPage) => {
        page = nextPage
        renderRows()
      },
    })
  }

  renderRows()
}
