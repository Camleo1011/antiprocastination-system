import { clockMinutes, statuses } from './goal-store.js'
import { mountDemoLinks } from '../shared/demo-mode.js'

const navigationIcons = {
  home: '<path d="m4 11 8-7 8 7M6 10v10h12V10"/>',
  agenda: '<path d="M4 6h16v14H4zM4 10h16M8 3v4m8-4v4"/>',
  goals:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 12v.1"/>',
  ranking:
    '<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H4v2a3 3 0 0 0 3 3m9-5h4v2a3 3 0 0 1-3 3m-5 3v4m-4 2h8"/>',
  profile:
    '<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
}

function navigationIcon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${navigationIcons[name]}</svg>`
}

export function mountHeader(home, goals) {
  const header = document.querySelector('.goals-header')
  header.innerHTML = `
    <div class="goals-header-inner">
      <a class="goals-brand" href="${home}home/"><span class="goals-brand-mark">${navigationIcon('goals')}</span> FocusStrike</a>
      <nav aria-label="Principal">
        <a href="${home}home/">${navigationIcon('home')}Inicio</a>
        <a href="${home}agenda/">${navigationIcon('agenda')}Agenda</a>
        <a href="${goals}" aria-current="page">${navigationIcon('goals')}Metas</a>
        <a href="${home}ranking/">${navigationIcon('ranking')}Ranking</a>
        <a href="${home}profile/">${navigationIcon('profile')}Perfil</a>
      </nav>
    </div>`
  mountDemoLinks(header.querySelector('nav'), home)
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

export function detailRow(list, label, value) {
  const row = element('div')
  row.append(element('dt', label), element('dd', value))
  list.append(row)
}
