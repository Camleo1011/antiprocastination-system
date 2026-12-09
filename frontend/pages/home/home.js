import { showServiceError } from '../../components/service-error/service-error.js'
import {
  clockMinutes,
  listGoals,
  localToday,
  statuses,
} from '../metas/goal-store.js'

import { enableOfflineContingency } from '../shared/offline-navigation.js'
import { isDemo, mountDemoLinks } from '../shared/demo-mode.js'

enableOfflineContingency('../')

const sampleTasks = [
  {
    nombre: 'Repasar vocabulario',
    goalName: 'Aprender inglés',
    categoria: 'idiomas',
    horario_inicio: '07:00',
    horario_fin: '08:00',
    estado: 'finalizada',
  },
  {
    nombre: 'Estudiar capítulo 3',
    goalName: 'Aprender cálculo',
    categoria: 'estudio',
    horario_inicio: '09:00',
    horario_fin: '11:00',
    estado: 'en_curso',
  },
  {
    nombre: 'Leer capítulo 2',
    goalName: 'Leer 2 libros',
    categoria: 'lectura',
    horario_inicio: '14:00',
    horario_fin: '15:00',
    estado: 'pendiente',
  },
  {
    nombre: 'Caminar 1 h',
    goalName: 'Caminar a diario',
    categoria: 'deporte',
    horario_inicio: '18:00',
    horario_fin: '19:00',
    estado: 'pendiente',
  },
]

const number = new Intl.NumberFormat('es-CO')
const date = new Intl.DateTimeFormat('es-CO', { dateStyle: 'full' })
const rowTemplate = document.querySelector('#subgoal-row')
const agenda = document.querySelector('#agenda-items')
const empty = document.querySelector('#agenda-empty')
const current = document.querySelector('.current')
const params = new URLSearchParams(location.search)
const preview = params.get('preview') === '1'
const nav = document.querySelector('.main-nav')

if (isDemo()) {
  const agendaLink = nav.querySelector('a[href="../agenda/"]')
  if (agendaLink) agendaLink.href = '../agenda/?demo=1'
  mountDemoLinks(nav, '../')
}

if (preview) {
  const rankingLink = nav.querySelector('a[href="../ranking/"]')
  if (rankingLink) rankingLink.href = '../ranking/?preview=1'
  const profileLink = nav.querySelector('a[href="../profile/"]')
  if (profileLink) profileLink.href = '../profile/?preview=1'
}

function todayTasks(day) {
  return listGoals()
    .flatMap(({ meta, submetas }) =>
      submetas
        .filter(({ fecha_programada }) => fecha_programada === day)
        .map((task) => ({
          ...task,
          goalName: meta.nombre,
          categoria: meta.categoria,
        })),
    )
    .sort((first, second) =>
      first.horario_inicio.localeCompare(second.horario_inicio),
    )
}

function renderRow(task) {
  const row = rowTemplate.content.firstElementChild.cloneNode(true)
  row.dataset.category = task.categoria
  row.querySelector('.subgoal-name').textContent = task.nombre || task.goalName
  const time = `${task.horario_inicio}–${task.horario_fin}`
  row.querySelector('.subgoal-schedule').textContent =
    task.nombre && task.nombre !== task.goalName ?
      `${task.goalName} · ${time}`
    : time

  const status = statuses[task.estado]
  const badge = row.querySelector('.badge')
  badge.dataset.status = task.estado
  badge.querySelector('.badge-icon').textContent = status?.icon ?? ''
  const score = task.puntaje_obtenido
  const result =
    score == null ? 'sin calificación' : `${number.format(score)} puntos`
  badge.querySelector('.badge-label').textContent =
    task.estado === 'finalizada' ?
      `${status.label} · ${result}`
    : (status?.label ?? 'Estado desconocido')
  return row
}

function renderTasks(tasks, minute) {
  const inProgress = tasks.find(({ estado }) => estado === 'en_curso')
  const next = tasks.find(
    ({ estado, horario_fin }) =>
      estado === 'pendiente' && clockMinutes(horario_fin) > minute,
  )
  const featured = inProgress ?? next

  empty.hidden = tasks.length > 0
  agenda.hidden = tasks.length === 0

  for (const task of tasks) {
    const item = document.createElement('li')
    item.append(renderRow(task))
    agenda.append(item)
  }

  if (featured) {
    current.querySelector('h2').textContent =
      inProgress ? 'Ahora' : 'Próxima submeta'
    current.querySelector('#current-subgoal').append(renderRow(featured))
    current.hidden = false
  }
}

function renderHome() {
  const now = new Date()
  const day = preview ? '2026-11-02' : localToday()
  const dayLabel = date.format(new Date(`${day}T12:00:00`))
  const today = document.querySelector('#today')
  today.dateTime = day
  today.textContent = dayLabel[0].toUpperCase() + dayLabel.slice(1)

  if (preview) {
    document.querySelector('#home-content h1').textContent = 'Hola, Ana'
    document.querySelector('.account-name').textContent = 'Ana Gómez'
    document.querySelector('.avatar').textContent = 'A'
    document.querySelector('#score').textContent = number.format(1150)
    document.querySelector('#streak').textContent = '5'
    document.querySelector('#rank').textContent = '13'
    document.querySelector('.preview-label').hidden = false

    const note = current.querySelector('.current-note')
    note.textContent =
      'Evidencia desde las 10:38 (80 %). Quedan 12 minutos de tiempo estipulado.'
    note.hidden = false
    renderTasks(sampleTasks, clockMinutes('10:48'))
    return
  }

  let tasks
  try {
    tasks = todayTasks(day)
  } catch {
    empty.textContent =
      'No se pudo cargar la agenda guardada en este navegador.'
    return
  }
  renderTasks(tasks, now.getHours() * 60 + now.getMinutes())
}

const url = new URL(location.href)
const serviceStatus = Number(url.searchParams.get('service-error'))
if (serviceStatus === 500 || serviceStatus === 503) {
  const content = document.querySelector('#home-content')
  content.hidden = true
  showServiceError(document.querySelector('#home-service'), {
    status: serviceStatus,
    reference: 'req-7f3a9c',
    retry() {
      url.searchParams.delete('service-error')
      history.replaceState(null, '', url)
      content.hidden = false
      renderHome()
      document.querySelector('#main').focus()
      return true
    },
    checkStatus() {
      return 'Vista previa: el estado del servicio no está conectado.'
    },
  })
} else renderHome()
