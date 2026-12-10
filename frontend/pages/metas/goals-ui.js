import { clockMinutes, statuses } from './goal-store.js'
export function element(tag, value, className) {
  const node = document.createElement(tag)
  if (value != null) node.textContent = value
  if (className) node.className = className
  return node
}

export function badge(status, extra = '') {
  const { label, icon } = statuses[status]
  const node = element('span', null, `status status--${status}`)
  const glyph = element('span', icon)
  glyph.setAttribute('aria-hidden', 'true')
  node.append(glyph, `${label}${extra}`)
  return node
}

export function option(value, label) {
  const node = element('option', label)
  node.value = value
  return node
}

export function formatDate(value) {
  return value.split('-').reverse().join('/')
}

export function schedule({ horario_inicio, horario_fin }) {
  return `${horario_inicio.slice(0, 5)}–${horario_fin.slice(0, 5)}`
}

export function subgoalSchedule(subgoal) {
  const minutes =
    clockMinutes(subgoal.horario_fin) - clockMinutes(subgoal.horario_inicio)
  return `${formatDate(subgoal.fecha_programada)} · ${schedule(subgoal)} · ${minutes / 60} h`
}

export function detailRow(list, label, value) {
  const row = element('div')
  row.append(element('dt', label), element('dd', value))
  list.append(row)
}
