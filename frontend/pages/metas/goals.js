import { mountClientHeader } from '../shared/client-header.js'
import {
  categories,
  getGoal,
  isBreakdownPending,
  listGoals,
  statuses,
} from './goal-store.js'
import { confirmGoalDeletion } from './goal-delete.js'
import {
  badge,
  detailRow,
  element,
  formatDate,
  option,
  schedule,
  subgoalSchedule,
} from './goals-ui.js'

mountClientHeader({ root: '../', current: 'metas' })

const main = document.querySelector('main')
const params = new URLSearchParams(location.search)
const id = params.get('id')
const pageSize = 5

function showList() {
  main.innerHTML = `
    <div class="goals-heading">
      <h1>Mis metas</h1>
      <a class="primary-button button-link" href="./nueva/">+ Nueva meta</a>
    </div>
    <p class="goal-callout goal-callout--success" role="status" id="list-feedback" hidden></p>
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

  if (params.get('resultado') === 'eliminada') {
    const message = main.querySelector('#list-feedback')
    message.hidden = false
    message.textContent = 'Meta eliminada.'
  }
  const items = listGoals()
  const statusField = main.querySelector('[name="estado"]')
  const categoryField = main.querySelector('[name="categoria"]')
  const order = main.querySelector('[name="orden"]')
  const list = main.querySelector('ul')
  const message = main.querySelector('#goal-list-status')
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
  item.append(link, deleteButton(meta))
  return item
}

function deleteButton(meta) {
  const button = element(
    'button',
    'Eliminar',
    'secondary-button goal-danger-button',
  )
  button.type = 'button'
  button.setAttribute('aria-label', `Eliminar la meta ${meta.nombre}`)
  button.setAttribute('aria-haspopup', 'dialog')
  button.addEventListener('click', () => {
    button.focus()
    const problem = confirmGoalDeletion(meta.id_meta)
    if (!problem) return
    const message = element('p', problem, 'goal-callout goal-callout--error')
    message.setAttribute('role', 'alert')
    button.after(message)
    message.tabIndex = -1
    message.focus()
  })
  return button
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
  const heading = element('div', null, 'goals-heading')
  const actions = element('div', null, 'goal-detail-actions')
  const edit = element('a', 'Editar meta', 'secondary-button button-link')
  edit.href = `./nueva/?id=${meta.id_meta}`
  actions.append(edit, deleteButton(meta))
  heading.append(element('h1', meta.nombre), actions)
  main.append(heading, chips)

  if (params.get('resultado') === 'actualizada') {
    const message = element(
      'p',
      'Cambios guardados.',
      'goal-callout goal-callout--success',
    )
    message.setAttribute('role', 'status')
    main.append(message)
  }
  if (isBreakdownPending(record)) {
    const notice = element('section', null, 'goal-callout')
    const retry = element(
      'a',
      'Reintentar desglose',
      'secondary-button button-link',
    )
    retry.href = `./nueva/?id=${meta.id_meta}&paso=espera`
    const manual = element('a', 'Desglose manual', 'primary-button button-link')
    manual.href = `./nueva/?id=${meta.id_meta}&paso=submetas`
    const links = element('div', null, 'goal-detail-actions')
    links.append(retry, manual)
    notice.append(
      element('h2', 'Desglose pendiente'),
      element(
        'p',
        'Tu meta está guardada. Las submetas aparecerán en Agenda al completar el desglose.',
      ),
      links,
    )
    main.append(notice)
  }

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
    if (submeta.descripcion) text.append(element('p', submeta.descripcion))
    item.append(text, badge(submeta.estado, suffix))
    list.append(item)
  }
  plan.append(element('h2', `Submetas (${submetas.length})`), list)
  grid.append(data, plan)
  main.append(grid)
  const advice = (record.recomendaciones ?? []).filter(
    ({ decision }) => decision !== 'rechazada',
  )
  if (advice.length) {
    const recommendations = element('section', null, 'goals-card goal-advice')
    const tips = element('ul')
    for (const recommendation of advice) {
      for (const suggestion of recommendation.sugerencias)
        tips.append(element('li', suggestion))
    }
    recommendations.append(element('h2', 'Consejos para tu meta'), tips)
    main.append(recommendations)
  }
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
