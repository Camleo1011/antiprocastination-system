import { categories, getGoal, listGoals, statuses } from './goal-store.js'
import {
  badge,
  element,
  formatDate,
  mountHeader,
  option,
  schedule,
  subgoalSchedule,
} from './goals-ui.js'

mountHeader('../', './')

const main = document.querySelector('main')
const id = new URLSearchParams(location.search).get('id')
const pageSize = 5

function showList() {
  main.innerHTML = `
    <div class="goals-heading">
      <h1>Mis metas</h1>
      <a class="primary-button button-link" href="./nueva/">+ Nueva meta</a>
    </div>
    <div class="goals-filters">
      <label>Estado <select name="estado"><option value="">Todos</option></select></label>
      <label>Categoría <select name="categoria"><option value="">Todas</option></select></label>
      <label>Orden
        <select name="orden">
          <option value="recent">Más recientes</option>
          <option value="oldest">Más antiguas</option>
          <option value="name">Nombre</option>
        </select>
      </label>
    </div>
    <p id="goal-list-status" role="status"></p>
    <ul class="goal-list" aria-label="Metas"></ul>
    <nav class="pagination" aria-label="Paginación de metas" hidden>
      <button type="button" class="secondary-button">Anterior</button>
      <span></span>
      <button type="button" class="secondary-button">Siguiente</button>
    </nav>`

  const items = listGoals()
  const statusField = main.querySelector('[name="estado"]')
  const categoryField = main.querySelector('[name="categoria"]')
  const order = main.querySelector('[name="orden"]')
  const list = main.querySelector('ul')
  const message = main.querySelector('[role="status"]')
  const pagination = main.querySelector('.pagination')
  const [previous, next] = pagination.querySelectorAll('button')
  let page = 1

  for (const [key, { label }] of Object.entries(statuses)) {
    statusField.append(option(key, label))
  }
  for (const [key, label] of Object.entries(categories)) {
    categoryField.append(option(key, label))
  }

  function render() {
    const filtered = items.filter(
      ({ meta }) =>
        (!statusField.value || meta.estado === statusField.value) &&
        (!categoryField.value || meta.categoria === categoryField.value),
    )
    filtered.sort((a, b) => {
      if (order.value === 'name')
        return a.meta.nombre.localeCompare(b.meta.nombre, 'es')
      const dateOrder = a.meta.fecha_creacion.localeCompare(
        b.meta.fecha_creacion,
      )
      return order.value === 'oldest' ? dateOrder : -dateOrder
    })

    const total = Math.max(1, Math.ceil(filtered.length / pageSize))
    const start = (page - 1) * pageSize
    list.replaceChildren(
      ...filtered.slice(start, start + pageSize).map(goalRow),
    )
    message.className = filtered.length ? 'sr-only' : 'goals-card'
    if (!items.length) message.textContent = 'Aún no tienes metas.'
    else if (!filtered.length)
      message.textContent = 'No hay metas que coincidan con los filtros.'
    else
      message.textContent = `${filtered.length} metas. Página ${page} de ${total}.`

    pagination.hidden = total === 1
    pagination.querySelector('span').textContent = `Página ${page} de ${total}`
    previous.disabled = page === 1
    next.disabled = page === total
  }

  main.querySelector('.goals-filters').addEventListener('change', () => {
    page = 1
    render()
  })
  previous.addEventListener('click', () => {
    page--
    render()
    if (previous.disabled) next.focus()
  })
  next.addEventListener('click', () => {
    page++
    render()
    if (next.disabled) previous.focus()
  })
  render()
}

function goalRow({ meta, submetas }) {
  const item = element('li', null, 'goals-card goal-row')
  const link = element('a', null, 'goal-row-link')
  link.href = `?id=${meta.id_meta}`
  const heading = element('div', null, 'goal-row-heading')
  heading.append(element('h2', meta.nombre), badge(meta.estado))
  const singleDay = meta.dias_destinados === 1
  const type = singleDay ? 'Un día' : `Multidía · ${meta.dias_destinados} días`
  const firstDate = formatDate(meta.fecha_inicio)
  const dateSummary =
    singleDay ? firstDate : (
      `Primera fecha ${firstDate} · Última fecha ${formatDate(meta.fecha_fin)}`
    )
  const completed = submetas.filter(
    (submeta) => submeta.estado === 'finalizada',
  ).length
  const unit = submetas.length === 1 ? 'submeta' : 'submetas'
  link.append(
    heading,
    element('p', `${categories[meta.categoria]} · ${type}`),
    element('p', dateSummary),
    element('p', `Avance: ${completed} de ${submetas.length} ${unit}`),
    element(
      'p',
      meta.requiere_evidencia ? 'Requiere evidencia' : 'Sin evidencia',
    ),
  )
  item.append(link)
  return item
}

function detailRow(list, label, value) {
  const row = element('div')
  row.append(element('dt', label), element('dd', value))
  list.append(row)
}

function showDetail() {
  const back = element('a', '‹ Mis metas', 'back-link')
  back.href = './'
  main.replaceChildren(back)
  const record = /^[1-9]\d*$/.test(id) ? getGoal(id) : null
  if (!record) {
    document.title = 'Meta no encontrada · FocusStrike'
    main.append(element('h1', 'Meta no encontrada'))
    return
  }

  const { meta, submetas } = record
  document.title = `${meta.nombre} · FocusStrike`
  const chips = element('div', null, 'goal-tags')
  chips.append(
    badge(meta.estado),
    element(
      'span',
      meta.requiere_evidencia ? 'Requiere evidencia' : 'Sin evidencia',
      'goal-chip',
    ),
  )
  main.append(element('h1', meta.nombre), chips)

  const grid = element('div', null, 'goal-detail-grid')
  const data = element('section', null, 'goals-card')
  const facts = element('dl', null, 'goal-facts')
  detailRow(facts, 'Categoría', categories[meta.categoria])
  detailRow(facts, 'Tiempo total', `${meta.tiempo_total} h`)
  detailRow(facts, 'Horario diario', schedule(meta))
  if (meta.dias_destinados === 1) {
    detailRow(facts, 'Fecha', `${formatDate(meta.fecha_inicio)} · 1 día`)
  } else {
    detailRow(facts, 'Días de trabajo', `${meta.dias_destinados} días`)
  }
  detailRow(
    facts,
    'Modo de inicio',
    meta.modo_inicio === 'manual' ? 'Manual' : 'Automático',
  )
  if (meta.descripcion) detailRow(facts, 'Descripción', meta.descripcion)
  data.append(element('h2', 'Datos de la meta'), facts)

  const plan = element('section', null, 'goals-card')
  const list = element('ul', null, 'goal-subtasks')
  for (const submeta of submetas) {
    const item = element('li', null, 'goal-subtask')
    const text = element('div')
    text.append(
      element('strong', submeta.nombre || meta.nombre),
      element('p', subgoalSchedule(submeta)),
    )
    const score = submeta.puntaje_obtenido
    let suffix = ''
    if (submeta.estado === 'finalizada') {
      suffix = score == null ? ' · Sin calificación' : ` · ${score} puntos`
    }
    item.append(text, badge(submeta.estado, suffix))
    list.append(item)
  }
  plan.append(element('h2', `Submetas (${submetas.length})`), list)
  grid.append(data, plan)
  main.append(grid)
}

function renderPage() {
  try {
    if (id === null) showList()
    else showDetail()
  } catch {
    const error = element(
      'p',
      'Revisa el almacenamiento del navegador y vuelve a intentar.',
    )
    error.setAttribute('role', 'alert')
    const retry = element('button', 'Reintentar', 'secondary-button')
    retry.addEventListener('click', renderPage)
    main.replaceChildren(
      element('h1', 'No se pudieron cargar las metas'),
      error,
      retry,
    )
  }
}

renderPage()
window.addEventListener('pageshow', (event) => {
  if (event.persisted) renderPage()
})
