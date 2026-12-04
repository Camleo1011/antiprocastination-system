import { listGoals, statuses } from '../metas/goal-store.js'

const GOAL_COLORS = 6
// Reconoce las metas de ejemplo guardadas antes de que tuvieran la marca demo.
const legacyDemoGoals = new Map([
  [910001, 'Aprender inglés'],
  [910002, 'Aprender cálculo'],
  [910003, 'Leer 2 libros'],
  [910004, 'Caminar a diario'],
])

const badgeClass = {
  pendiente: 'badge--pending',
  en_curso: 'badge--active',
  finalizada: 'badge--done',
}

function goalColor(meta) {
  const key = String(meta.id_meta ?? meta.nombre)
  let hash = 0
  for (const character of key) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  }
  return `var(--goal-${(hash % GOAL_COLORS) + 1})`
}

export function readTasks({ includeDemo = true } = {}) {
  return listGoals()
    .filter(
      ({ meta, demo }) =>
        includeDemo ||
        (!demo && legacyDemoGoals.get(meta.id_meta) !== meta.nombre),
    )
    .flatMap(({ meta, submetas = [] }) =>
      submetas.map((subgoal) => ({
        ...subgoal,
        meta,
        color: goalColor(meta),
      })),
    )
}

export function taskName(task) {
  return task.nombre || task.meta.nombre
}

export function timeRange(task) {
  return `${task.horario_inicio.slice(0, 5)}–${task.horario_fin.slice(0, 5)}`
}

export function sortedTasks(tasks) {
  return [...tasks].sort((a, b) => {
    const byDate = a.fecha_programada.localeCompare(b.fecha_programada)
    return byDate || a.horario_inicio.localeCompare(b.horario_inicio)
  })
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

export function taskCard(task, { readOnly = false } = {}) {
  const card = document.createElement(readOnly ? 'div' : 'a')
  card.className = 'task-card'
  if (!readOnly) {
    card.href = `../subgoal/index.html?id=${encodeURIComponent(task.id_submeta)}`
  }
  card.style.setProperty('--goal-color', task.color)

  const main = document.createElement('span')
  main.className = 'task-card-main'
  const title = document.createElement('strong')
  title.textContent = taskName(task)
  const detail = document.createElement('span')
  const stale =
    readOnly && task.estado === 'en_curso' ?
      ' · El tiempo puede estar desfasado'
    : ''
  detail.textContent = `${task.meta.nombre} · ${timeRange(task)}${stale}`
  main.append(title, detail)

  card.append(main, statusBadge(task))
  return card
}
