import { clockMinutes, statuses } from './goal-store.js'

export function mountHeader(home, goals) {
  const header = document.querySelector('.goals-header')
  header.innerHTML = `
    <div class="goals-header-inner">
      <a class="goals-brand" href="${home}"><span aria-hidden="true">◎</span> FocusStrike</a>
      <nav aria-label="Principal">
        <a href="${home}">Inicio</a>
        <a href="${goals}" aria-current="page">Metas</a>
      </nav>
    </div>`
}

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
