import {
  actionButton,
  escapeHtml,
  formatDate,
  renderPagination,
} from '../admin-ui.js'

const pageSize = 5
const verdicts = {
  excelente: ['Excelente', 'done'],
  incoherente: ['Incoherente', 'warning'],
  invalida: ['Inválida', 'danger'],
  sin_dictamen: ['Sin dictamen', 'neutral'],
}
const states = {
  en_evaluacion: ['En evaluación', 'info'],
  evaluada: ['Evaluada', 'neutral'],
  error: ['Error', 'danger'],
  error_persistente: ['Error persistente', 'danger'],
}

function options(labels) {
  return Object.entries(labels)
    .map(([value, [label]]) => `<option value="${value}">${label}</option>`)
    .join('')
}

function badge(labels, value) {
  const [label, tone] =
    Object.hasOwn(labels, value) ? labels[value] : ['Desconocido', 'neutral']
  return `<span class="admin-badge admin-badge--${tone}">${label}</span>`
}

export const verdictBadge = (value) => badge(verdicts, value ?? 'sin_dictamen')
export const stateBadge = (value) => badge(states, value)

function evidenceRow(
  { id, usuario, submeta, intento, fechaEnvio, dictamen, estado },
  detailUrl,
) {
  const open = actionButton(
    'Abrir',
    id == null ? null : detailUrl?.(id),
    'Detalle no disponible para este envío',
  )
  return `
    <tr>
      <td data-label="Usuario"><strong>${escapeHtml(usuario)}</strong></td>
      <td data-label="Submeta">${escapeHtml(submeta)}</td>
      <td data-label="Envío y fecha">${escapeHtml(intento)}.º · ${escapeHtml(fechaEnvio ? formatDate(fechaEnvio) : 'Sin fecha')}</td>
      <td data-label="Dictamen">${verdictBadge(dictamen)}</td>
      <td data-label="Estado">${stateBadge(estado)}</td>
      <td data-label="Acciones">${open.outerHTML}</td>
    </tr>`
}

// loadPage is a UI adapter for authorized metadata. No HTTP route or payload is defined here.
// It receives { filters, page, pageSize, signal } and returns { items, total }.
export function mountEvidenceList(
  main,
  { loadPage, detailUrl, demo = false } = {},
) {
  main.innerHTML = `
    <h1>Evidencias</h1>
    ${demo ? '<p class="admin-note">Datos de ejemplo del cierre administrativo. No incluyen los archivos originales.</p>' : ''}
    <form aria-label="Filtros de evidencias">
      <fieldset class="evidence-filters" disabled>
        <legend class="admin-sr-only">Filtrar evidencias</legend>
        <div class="admin-filters">
          <label>
            Usuario
            <input name="usuario" type="search" placeholder="Todos los usuarios" autocomplete="off" />
          </label>
          <label>
            Dictamen
            <select name="dictamen"><option value="">Todos</option>${options(verdicts)}</select>
          </label>
          <label>
            Estado
            <select name="estado"><option value="">Todos</option>${options(states)}</select>
          </label>
          <fieldset class="evidence-dates">
            <legend>Rango de fechas de envío</legend>
            <label>Desde <input name="desde" type="date" /></label>
            <label>Hasta <input name="hasta" type="date" /></label>
          </fieldset>
        </div>
        <div class="admin-filter-actions">
          <button class="admin-button" type="submit">Aplicar filtros</button>
          <button class="admin-button" type="reset">Quitar filtros</button>
        </div>
      </fieldset>
    </form>

    <section class="admin-empty" id="evidence-message">
      <h2>Listado no disponible</h2>
      <p>Los envíos estarán disponibles cuando se conecte el servicio de evidencias.</p>
      ${loadPage ? '' : '<a href="?demo=1">Ver datos de ejemplo</a>'}
      <button class="admin-button" type="button" id="evidence-retry" hidden>Reintentar</button>
    </section>
    <div id="evidence-status" class="admin-sr-only" role="status"></div>
    <div class="admin-table-wrap" id="evidence-table" hidden></div>
    <nav class="admin-pagination" aria-label="Paginación de evidencias" hidden></nav>`

  if (!loadPage) return

  const form = main.querySelector('form')
  const fieldset = form.querySelector('.evidence-filters')
  const from = form.elements.desde
  const to = form.elements.hasta
  const message = main.querySelector('#evidence-message')
  const messageTitle = message.querySelector('h2')
  const messageText = message.querySelector('p')
  const retry = main.querySelector('#evidence-retry')
  const status = main.querySelector('#evidence-status')
  const table = main.querySelector('#evidence-table')
  const pagination = main.querySelector('.admin-pagination')
  let filters = {}
  let page = 1
  let activeRequest

  function showMessage(title, text, canRetry = false) {
    table.hidden = true
    pagination.hidden = true
    messageTitle.textContent = title
    messageText.textContent = text
    message.hidden = false
    retry.hidden = !canRetry
    status.textContent = `${title}. ${text}`
  }

  async function load(nextPage = 1, moveFocus = false) {
    activeRequest?.abort()
    const request = new AbortController()
    activeRequest = request
    page = nextPage
    if (moveFocus) main.focus()
    showMessage('Cargando evidencias…', '')
    table.replaceChildren()
    pagination.replaceChildren()

    try {
      const { items, total } = await loadPage({
        filters,
        page,
        pageSize,
        signal: request.signal,
      })
      if (request.signal.aborted) return

      const totalPages = Math.ceil(total / pageSize)
      if (totalPages && page > totalPages) {
        return load(totalPages)
      }
      if (!items.length) {
        const filtered = Object.values(filters).some(Boolean)
        showMessage(
          filtered ? 'Sin resultados' : 'No hay evidencias',
          filtered ?
            'Ningún envío coincide con los filtros.'
          : 'Todavía no hay envíos para mostrar.',
        )
        return
      }

      table.innerHTML = `
        <table class="admin-table" role="table" aria-label="Envíos de evidencias">
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col">Usuario</th>
              <th scope="col">Submeta</th>
              <th scope="col">Envío y fecha</th>
              <th scope="col">Dictamen</th>
              <th scope="col">Estado</th>
              <th scope="col">Acciones</th>
            </tr>
          </thead>
          <tbody>${items.map((item) => evidenceRow(item, detailUrl)).join('')}</tbody>
        </table>`
      renderPagination(pagination, {
        page,
        totalPages,
        total,
        pageSize,
        onChange: (next) => load(next, true),
      })
      message.hidden = true
      table.hidden = false
      status.textContent = `Página ${page} de ${totalPages}. ${total} envíos.`
    } catch {
      if (request.signal.aborted) return
      showMessage(
        'Error al consultar las evidencias',
        'Intenta cargar el listado de nuevo.',
        true,
      )
    }
  }

  function validateRange() {
    to.setCustomValidity(
      from.value && to.value && from.value > to.value ?
        'La fecha final debe ser igual o posterior a la fecha inicial.'
      : '',
    )
  }

  from.addEventListener('input', validateRange)
  to.addEventListener('input', validateRange)
  form.addEventListener('submit', (event) => {
    event.preventDefault()
    filters = Object.fromEntries(
      [...new FormData(form)].map(([key, value]) => [key, value.trim()]),
    )
    load()
  })
  form.addEventListener('reset', () => {
    to.setCustomValidity('')
    filters = {}
    load()
  })
  retry.addEventListener('click', () => load(page, true))

  fieldset.disabled = false
  load()
}
