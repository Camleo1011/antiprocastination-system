import { isDemo, scopedStorageKey } from '../shared/demo-mode.js'
import { listGoals } from '../metas/goal-store.js'
import { mountClientHeader } from '../shared/client-header.js'

const minute = 60_000
const historyPrefix = scopedStorageKey('focusstrike:pomodoro:v1:')
const timesKey = scopedStorageKey('focusstrike:pomodoro-times:v1')
const durations = { focus: 25, break: 5 }
if (isDemo()) {
  try {
    const saved = JSON.parse(localStorage.getItem(timesKey))
    for (const phase of ['focus', 'break']) {
      if (Number.isInteger(saved?.[phase]) && saved[phase] > 0)
        durations[phase] = saved[phase]
    }
  } catch {
    // Use the default durations when the demo settings are unavailable.
  }
}
const timeFormat = new Intl.DateTimeFormat('es', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})
const dateFormat = new Intl.DateTimeFormat('es', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

mountClientHeader({ root: '../' })

const timer = document.querySelector('#timer')
const progress = document.querySelector('#clock-progress')
const phaseLabel = document.querySelector('#phase')
const durationsLabel = document.querySelector('#durations')
const toggleButton = document.querySelector('#toggle-timer')
const toggleLabel = document.querySelector('#timer-action')
const timerIcon = document.querySelector('#timer-icon')
const resetButton = document.querySelector('#reset-timer')
const finishButton = document.querySelector('#finish-timer')
const subgoal = document.querySelector('#subgoal')
const subgoalNotice = document.querySelector('#subgoal-notice')
const editButton = document.querySelector('#edit-times')
const timesDialog = document.querySelector('#times-dialog')
const resetDialog = document.querySelector('#reset-dialog')
const timesForm = document.querySelector('#times-form')
const focusInput = document.querySelector('#focus-minutes')
const breakInput = document.querySelector('#break-minutes')
const notice = document.querySelector('#timer-notice')
const history = document.querySelector('#history')
const historyEmpty = document.querySelector('#history-empty')
const historyError = document.querySelector('#history-error')
const rowTemplate = document.querySelector('#session-row')

let phase = null
let focusSession = null
let deadline = null
let pausedRemaining = 0
let subgoals = []
let sessions = []

function loadSubgoals() {
  const selected = subgoal.value
  subgoals = []
  subgoalNotice.textContent = ''
  try {
    subgoals = listGoals().flatMap(({ meta, submetas }) =>
      submetas
        .filter(({ estado }) => estado === 'en_curso')
        .map(({ id_submeta, nombre }) => ({
          id: id_submeta,
          name: nombre || meta.nombre,
        })),
    )
  } catch {
    subgoalNotice.textContent = 'No se pudieron cargar las submetas locales.'
  }

  subgoal.replaceChildren(
    new Option('Sin submeta vinculada', ''),
    ...subgoals.map(({ id, name }) => new Option(name, String(id))),
  )
  if (subgoals.some(({ id }) => String(id) === selected)) {
    subgoal.value = selected
  }
}

function dateLabel(date) {
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)
  if (date.toDateString() === today.toDateString()) return 'Hoy'
  if (date.toDateString() === yesterday.toDateString()) return 'Ayer'
  return dateFormat.format(date)
}

function renderHistory() {
  history.replaceChildren()
  historyEmpty.hidden = sessions.length > 0 || Boolean(historyError.textContent)
  history.hidden = sessions.length === 0

  const sorted = sessions.toSorted((a, b) =>
    b.fecha_hora_inicio.localeCompare(a.fecha_hora_inicio),
  )
  for (const session of sorted) {
    const row = rowTemplate.content.cloneNode(true)
    const date = new Date(session.fecha_hora_inicio)
    const time = row.querySelector('time')
    time.dateTime = session.fecha_hora_inicio
    time.textContent = `${dateLabel(date)} ${timeFormat.format(date)}`
    row.querySelector('.session-minutes').textContent =
      ` · ${session.duracion_minutos} min`
    row.querySelector('.session-subgoal').textContent =
      session.nombre_submeta || 'Sin submeta vinculada'

    const badge = row.querySelector('.session-badge')
    const completed = session.estado === 'finalizada'
    badge.classList.toggle('session-badge--completed', completed)
    if (!completed) badge.querySelector('.icon').remove()
    badge.querySelector('.session-state').textContent =
      completed ? 'Completada' : 'Abandonada'
    history.append(row)
  }
}

function loadHistory() {
  try {
    sessions = Object.keys(localStorage)
      .filter((key) => key.startsWith(historyPrefix))
      .map((key) => JSON.parse(localStorage.getItem(key)))
      .filter(
        (session) =>
          session &&
          typeof session.fecha_hora_inicio === 'string' &&
          Number.isFinite(Date.parse(session.fecha_hora_inicio)) &&
          Number.isInteger(session.duracion_minutos) &&
          session.duracion_minutos >= 1 &&
          ['finalizada', 'abandonada'].includes(session.estado),
      )
  } catch {
    historyError.textContent = 'No se pudo leer el historial de este navegador.'
  }
  renderHistory()
}

function closeFocus(state, remaining) {
  const effectiveMinutes = Math.floor(
    (durations.focus * minute - remaining) / minute,
  )
  const result =
    state === 'finalizada' ? 'Sesión finalizada.' : 'Sesión abandonada.'
  if (effectiveMinutes < 1) {
    return `${result} No se registró porque duró menos de un minuto efectivo.`
  }

  const session = {
    fecha_hora_inicio: focusSession.startedAt,
    duracion_minutos: effectiveMinutes,
    estado: state,
    id_submeta: focusSession.subgoal?.id ?? null,
    nombre_submeta: focusSession.subgoal?.name ?? null,
  }
  sessions.push(session)
  try {
    localStorage.setItem(
      `${historyPrefix}${focusSession.id}`,
      JSON.stringify(session),
    )
  } catch {
    renderHistory()
    return `${result} El navegador no pudo guardarla. Estará en el historial hasta que salgas de la página.`
  }

  renderHistory()
  return `${result} Se registró en este navegador.`
}

function remainingTime(now) {
  if (!phase) return durations.focus * minute
  if (deadline === null) return pausedRemaining
  return Math.max(0, deadline - now)
}

function renderClock(now) {
  const remaining = remainingTime(now)
  const seconds = Math.ceil(remaining / 1000)
  const display = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
  if (timer.textContent !== display) timer.textContent = display

  const total = durations[phase ?? 'focus'] * minute
  const elapsedPercent = ((total - remaining) / total) * 100
  progress.setAttribute('stroke-dasharray', `${elapsedPercent} 100`)
}

function renderControls(now) {
  const moveFocus =
    !phase && [resetButton, finishButton].includes(document.activeElement)
  toggleButton.disabled = false
  toggleLabel.textContent =
    !phase ? 'Iniciar'
    : deadline === null ? 'Reanudar'
    : 'Pausar'
  timerIcon.setAttribute(
    'href',
    deadline === null ? '#play-icon' : '#pause-icon',
  )
  const label = phase === 'break' ? 'Descanso' : 'Foco'
  phaseLabel.textContent =
    phase && deadline === null ? `${label} en pausa` : label
  durationsLabel.textContent = `Foco ${durations.focus} min · descanso ${durations.break} min`
  resetButton.disabled = !phase
  finishButton.disabled = !phase
  subgoal.disabled = Boolean(phase) || subgoals.length === 0
  editButton.disabled = Boolean(phase)
  if (moveFocus) toggleButton.focus()
  renderClock(now)
}

function resetClock() {
  phase = null
  deadline = null
  focusSession = null
  loadSubgoals()
}

function tick(now = performance.now()) {
  if (deadline === null) return
  if (now < deadline) {
    renderClock(now)
    return
  }

  if (phase === 'focus') {
    const result = closeFocus('finalizada', 0)
    if (resetDialog.open) resetDialog.close()
    phase = 'break'
    deadline += durations.break * minute
    focusSession = null
    if (now < deadline) {
      notice.textContent = `${result} Comenzó el descanso.`
    } else {
      resetClock()
      notice.textContent = `${result} El descanso terminó.`
    }
  } else {
    resetClock()
    notice.textContent =
      'El descanso terminó. Puedes iniciar otra sesión de foco.'
  }
  renderControls(now)
}

toggleButton.addEventListener('click', () => {
  const now = performance.now()
  const previousPhase = phase
  tick(now)
  if (previousPhase !== phase) return

  if (!phase) {
    loadSubgoals()
    focusSession = {
      id: crypto.getRandomValues(new Uint32Array(4)).join('-'),
      startedAt: new Date().toISOString(),
      subgoal: subgoals.find(({ id }) => String(id) === subgoal.value),
    }
    phase = 'focus'
    deadline = now + durations.focus * minute
    notice.textContent = 'Sesión de foco iniciada.'
  } else if (deadline === null) {
    deadline = now + pausedRemaining
    notice.textContent = 'Temporizador reanudado.'
  } else {
    pausedRemaining = remainingTime(now)
    deadline = null
    notice.textContent = 'Temporizador en pausa.'
  }
  renderControls(now)
})

function endTimer(state) {
  const now = performance.now()
  const previousPhase = phase
  tick(now)
  if (!phase || previousPhase !== phase) return

  if (phase === 'focus') {
    notice.textContent = closeFocus(state, remainingTime(now))
  } else {
    notice.textContent =
      state === 'finalizada' ?
        'Descanso finalizado.'
      : 'Temporizador reiniciado.'
  }
  resetClock()
  renderControls(now)
}

resetButton.addEventListener('click', () => {
  tick()
  if (phase === 'focus') {
    resetDialog.returnValue = ''
    resetDialog.showModal()
  } else if (phase === 'break') {
    endTimer('abandonada')
  }
})

resetDialog.addEventListener('close', () => {
  if (resetDialog.returnValue !== 'reset' || phase !== 'focus') return
  endTimer('abandonada')
  toggleButton.focus()
})

finishButton.addEventListener('click', () => endTimer('finalizada'))

editButton.addEventListener('click', () => {
  focusInput.value = durations.focus
  breakInput.value = durations.break
  timesDialog.showModal()
})

document
  .querySelector('#cancel-times')
  .addEventListener('click', () => timesDialog.close())
timesForm.addEventListener('submit', (event) => {
  event.preventDefault()
  durations.focus = focusInput.valueAsNumber
  durations.break = breakInput.valueAsNumber
  timesDialog.close()
  notice.textContent = 'Tiempos actualizados.'
  if (isDemo()) {
    try {
      localStorage.setItem(timesKey, JSON.stringify(durations))
    } catch {
      notice.textContent = 'Tiempos actualizados para esta página. No se pudieron guardar.'
    }
  }
  renderControls(performance.now())
})

loadSubgoals()
loadHistory()
renderControls(performance.now())
setInterval(tick, 200)
document.addEventListener('visibilitychange', () => tick())
