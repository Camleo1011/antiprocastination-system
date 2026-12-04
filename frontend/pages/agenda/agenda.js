import { listGoals, localToday, statuses } from '../metas/goal-store.js'

const STORE_PREFIX = 'focusstrike:goals:v1:'
const GOAL_COLORS = 6
const month = document.querySelector('#month')
const state = document.querySelector('#state')
const goal = document.querySelector('#goal')
const calendar = document.querySelector('#calendar')
const list = document.querySelector('#list')
const empty = document.querySelector('#empty')
const toggle = document.querySelector('#toggle')
const params = new URLSearchParams(location.search)

const statusClass = {
  pendiente: 'state-pending',
  en_curso: 'state-active',
  finalizada: 'state-done',
}

const badgeClass = {
  pendiente: 'badge--pending',
  en_curso: 'badge--active',
  finalizada: 'badge--done',
}

const dateLabel = new Intl.DateTimeFormat('es-CO', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
})

let view = matchMedia('(max-width: 900px)').matches ? 'list' : 'calendar'

function localTime(hour, minute = 0, date = localToday()) {
  const [year, monthNumber, day] = date.split('-').map(Number)
  return new Date(year, monthNumber - 1, day, hour, minute).toISOString()
}

function seedDemo() {
  if (listGoals().length) return

  const today = localToday()
  const dayStart = new Date(`${today}T00:00:00`).getTime()
  const runningStart = new Date(
    Math.max(dayStart, Date.now() - 108 * 60000),
  ).toISOString()

  const entries = [
    {
      id: 910001,
      nombre: 'Aprender inglés',
      categoria: 'idiomas',
      horas: 1,
      inicio: '07:00',
      fin: '08:00',
      submeta: 'Repasar vocabulario',
      estado: 'finalizada',
      puntaje: 100,
      inicioReal: localTime(7),
      finReal: localTime(8),
      evidencia: false,
    },
    {
      id: 910002,
      nombre: 'Aprender cálculo',
      categoria: 'estudio',
      horas: 2,
      inicio: '09:00',
      fin: '11:00',
      submeta: 'Estudiar capítulo 3',
      estado: 'en_curso',
      puntaje: null,
      inicioReal: runningStart,
      finReal: null,
      evidencia: true,
    },
    {
      id: 910003,
      nombre: 'Leer 2 libros',
      categoria: 'lectura',
      horas: 1,
      inicio: '14:00',
      fin: '15:00',
      submeta: 'Leer capítulo 2',
      estado: 'pendiente',
      puntaje: null,
      inicioReal: null,
      finReal: null,
      evidencia: false,
    },
    {
      id: 910004,
      nombre: 'Caminar a diario',
      categoria: 'deporte',
      horas: 1,
      inicio: '18:00',
      fin: '19:00',
      submeta: 'Caminar 1 h',
      estado: 'pendiente',
      puntaje: null,
      inicioReal: null,
      finReal: null,
      evidencia: false,
    },
  ]

  for (const entry of entries) {
    const meta = {
      id_meta: entry.id,
      nombre: entry.nombre,
      categoria: entry.categoria,
      descripcion: null,
      tiempo_total: entry.horas,
      tipo: 'un_dia',
      dias_destinados: 1,
      fecha_inicio: today,
      fecha_fin: today,
      horario_inicio: entry.inicio,
      horario_fin: entry.fin,
      modo_inicio: 'manual',
      modo_planificacion: 'fechas_usuario',
      modo_desglose: null,
      requiere_evidencia: entry.evidencia,
      estado: 'pendiente',
      fecha_creacion: new Date().toISOString(),
    }
    const submeta = {
      id_submeta: entry.id + 100,
      id_meta: entry.id,
      nombre: entry.submeta,
      fecha_programada: today,
      horario_inicio: entry.inicio,
      horario_fin: entry.fin,
      hora_inicio_real: entry.inicioReal,
      hora_fin_real: entry.finReal,
      estado: entry.estado,
      puntaje_obtenido: entry.puntaje,
    }
    localStorage.setItem(
      `${STORE_PREFIX}${entry.id}`,
      JSON.stringify({ meta, submetas: [submeta] }),
    )
  }
}

if (params.get('demo') === '1') seedDemo()

function goalColor(meta) {
  const key = String(meta.id_meta ?? meta.nombre)
  let hash = 0
  for (const character of key) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  }
  return `var(--goal-${(hash % GOAL_COLORS) + 1})`
}

function readTasks() {
  return listGoals().flatMap(({ meta, submetas = [] }) =>
    submetas.map((subgoal) => ({
      ...subgoal,
      meta,
      color: goalColor(meta),
    })),
  )
}

function taskName(task) {
  return task.nombre || task.meta.nombre
}

function timeRange(task) {
  return `${task.horario_inicio.slice(0, 5)}–${task.horario_fin.slice(0, 5)}`
}

function taskDate(task) {
  return new Date(`${task.fecha_programada}T00:00:00Z`)
}

function sortedTasks(tasks) {
  return [...tasks].sort((a, b) => {
    const byDate = a.fecha_programada.localeCompare(b.fecha_programada)
    return byDate || a.horario_inicio.localeCompare(b.horario_inicio)
  })
}

function fillGoals(tasks) {
  const selected = goal.value
  const names = [...new Set(tasks.map((task) => task.meta.nombre))].sort(
    (a, b) => a.localeCompare(b, 'es'),
  )
  goal.replaceChildren(new Option('Todas', ''))
  for (const name of names) goal.add(new Option(name, name))
  goal.value = names.includes(selected) ? selected : ''
}

function statusBadge(task) {
  const status = statuses[task.estado]
  const badge = document.createElement('span')
  badge.className = `badge ${badgeClass[task.estado]}`
  const icon = document.createElement('span')
  icon.textContent = status.icon
  icon.setAttribute('aria-hidden', 'true')
  badge.append(icon, status.label)
  return badge
}

function taskLink(task) {
  const link = document.createElement('a')
  link.className = 'task'
  link.href = `../subgoal/index.html?id=${encodeURIComponent(task.id_submeta)}`
  link.style.setProperty('--goal-color', task.color)
  link.setAttribute(
    'aria-label',
    `${timeRange(task)} ${taskName(task)}, ${task.meta.nombre}, ${statuses[task.estado].label}`,
  )

  const time = document.createElement('span')
  time.className = 'task-time'
  time.textContent = task.horario_inicio.slice(0, 5)

  const title = document.createElement('span')
  title.className = 'task-title'
  title.textContent = taskName(task)

  const icon = document.createElement('span')
  icon.className = `task-state ${statusClass[task.estado]}`
  icon.textContent = statuses[task.estado].icon
  icon.setAttribute('aria-hidden', 'true')

  link.append(time, title, icon)
  return link
}

function taskCard(task) {
  const link = document.createElement('a')
  link.className = 'task-card'
  link.href = `../subgoal/index.html?id=${encodeURIComponent(task.id_submeta)}`
  link.style.setProperty('--goal-color', task.color)

  const main = document.createElement('span')
  main.className = 'task-card-main'
  const title = document.createElement('strong')
  title.textContent = taskName(task)
  const detail = document.createElement('span')
  detail.textContent = `${task.meta.nombre} · ${timeRange(task)}`
  main.append(title, detail)

  link.append(main, statusBadge(task))
  return link
}

function monthHeading(date) {
  const text = dateLabel.format(date)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function renderEmpty(hasTasks) {
  empty.replaceChildren()
  const heading = document.createElement('h2')
  const text = document.createElement('p')

  if (!hasTasks) {
    heading.textContent = 'Aún no tienes submetas'
    text.textContent = 'Crea una meta para ver sus submetas en la agenda.'
    const create = document.createElement('a')
    create.className = 'btn'
    create.href = '../metas/nueva/'
    create.textContent = 'Crear mi primera meta'
    empty.append(heading, text, create)
    if (params.get('demo') !== '1') {
      const demo = document.createElement('a')
      demo.className = 'btn'
      demo.href = '?demo=1'
      demo.textContent = 'Cargar datos de ejemplo'
      demo.style.marginInlineStart = '8px'
      empty.append(' ', demo)
    }
    return
  }

  heading.textContent = 'Sin resultados'
  text.textContent = 'No hay submetas para este mes y estos filtros.'
  const clear = document.createElement('button')
  clear.className = 'btn'
  clear.type = 'button'
  clear.textContent = 'Quitar filtros'
  clear.addEventListener('click', () => {
    state.value = ''
    goal.value = ''
    render()
  })
  empty.append(heading, text, clear)
}

function renderCalendar(tasks) {
  const [year, monthNumber] = month.value.split('-').map(Number)
  const first = new Date(Date.UTC(year, monthNumber - 1, 1))
  const offset = (first.getUTCDay() + 6) % 7
  const days = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate()
  const cells = Math.ceil((offset + days) / 7) * 7
  const today = localToday()
  const nodes = []

  for (const name of ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom']) {
    const weekday = document.createElement('strong')
    weekday.className = 'weekday'
    weekday.textContent = name
    nodes.push(weekday)
  }

  for (let index = 0; index < cells; index++) {
    const date = new Date(Date.UTC(year, monthNumber - 1, index - offset + 1))
    const key = date.toISOString().slice(0, 10)
    const matching = tasks.filter((task) => task.fecha_programada === key)
    const cell = document.createElement('div')
    cell.className = 'day'
    if (key.slice(0, 7) !== month.value) cell.classList.add('is-outside')
    if (key === today) cell.classList.add('is-today')

    const number = document.createElement('time')
    number.dateTime = key
    number.textContent = date.getUTCDate()
    cell.append(number)

    for (const task of matching.slice(0, 2)) cell.append(taskLink(task))

    if (matching.length > 2) {
      const more = document.createElement('button')
      more.className = 'more'
      more.type = 'button'
      more.dataset.date = key
      more.textContent = `+${matching.length - 2} más`
      more.setAttribute(
        'aria-label',
        `Ver ${matching.length - 2} submetas más del día ${date.getUTCDate()}`,
      )
      cell.append(more)
    }

    nodes.push(cell)
  }

  calendar.replaceChildren(...nodes)
}

function renderList(tasks) {
  const groups = new Map()
  for (const task of tasks) {
    if (!groups.has(task.fecha_programada))
      groups.set(task.fecha_programada, [])
    groups.get(task.fecha_programada).push(task)
  }

  const nodes = []
  for (const [key, items] of groups) {
    const section = document.createElement('section')
    section.className = 'day-group'
    const heading = document.createElement('h2')
    heading.dataset.date = key
    const prefix = key === localToday() ? 'Hoy · ' : ''
    heading.textContent = prefix + monthHeading(taskDate(items[0]))
    section.append(heading, ...items.map(taskCard))
    nodes.push(section)
  }

  list.replaceChildren(...nodes)
}

function showDay(date) {
  view = 'list'
  render()
  const heading = list.querySelector(`[data-date="${date}"]`)
  if (!heading) return
  heading.tabIndex = -1
  heading.scrollIntoView({ block: 'start' })
  heading.focus()
}

function render() {
  if (!month.value) month.value = localToday().slice(0, 7)
  const tasks = readTasks()
  fillGoals(tasks)

  const filtered = sortedTasks(
    tasks.filter(
      (task) =>
        task.fecha_programada.startsWith(month.value) &&
        (!state.value || task.estado === state.value) &&
        (!goal.value || task.meta.nombre === goal.value),
    ),
  )
  const hasTasks = filtered.length > 0

  empty.hidden = hasTasks
  calendar.hidden = !hasTasks || view !== 'calendar'
  list.hidden = !hasTasks || view !== 'list'
  toggle.setAttribute('aria-pressed', String(view === 'list'))
  toggle.textContent =
    view === 'list' ? 'Vista de calendario' : 'Vista de lista'

  if (!hasTasks) {
    renderEmpty(tasks.length > 0)
    return
  }

  if (view === 'calendar') renderCalendar(filtered)
  else renderList(filtered)
}

function moveMonth(delta) {
  const [year, monthNumber] = month.value.split('-').map(Number)
  const date = new Date(Date.UTC(year, monthNumber - 1 + delta, 1))
  month.value = date.toISOString().slice(0, 7)
  render()
}

month.value = localToday().slice(0, 7)

document.querySelector('#prev').addEventListener('click', () => moveMonth(-1))
document.querySelector('#next').addEventListener('click', () => moveMonth(1))
document.querySelector('#today').addEventListener('click', () => {
  month.value = localToday().slice(0, 7)
  render()
})
toggle.addEventListener('click', () => {
  view = view === 'list' ? 'calendar' : 'list'
  render()
})
for (const input of [month, state, goal]) {
  input.addEventListener('change', render)
}
calendar.addEventListener('click', (event) => {
  const more = event.target.closest('.more')
  if (more) showDay(more.dataset.date)
})

render()
