import { mountEvidenceFlow } from '../evidence-flow/evidence-flow.js'
import {
  evaluationLabels,
  evidenceUrl,
  provisionalPoints,
  uploadEligibility,
  verdictLabels,
} from '../evidence-flow/evidence-model.js'
import { consentMessage, evidenceService, serviceMessage, unavailableMessage } from '../evidence-flow/evidence-service.js'
import { listGoals, localToday, statuses } from '../metas/goal-store.js'
import { demoGoals, demoPreviewTime } from '../agenda/agenda-demo.js'
import { mountClientHeader } from '../shared/client-header.js'

const STORE_PREFIX = 'focusstrike:goals:v1:'
const GOAL_COLORS = 6
const params = new URLSearchParams(location.search)
const id = params.get('id')
const preview = params.get('preview') === '1'
const evidenceView = preview ? null : params.get('evidence')
mountClientHeader({ root: '../', current: 'agenda', preview })
const container = document.querySelector('#subgoal')
const pageStatus = document.querySelector('#page-status')
if (preview) {
  const back = document.querySelector('#detail-back')
  back.href = '../home/?preview=1'
  back.textContent = '‹ Volver a Inicio'
}
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
const timeFormat = new Intl.DateTimeFormat('es-CO', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

const badgeClass = {
  pendiente: 'badge--pending',
  en_curso: 'badge--active',
  finalizada: 'badge--done',
}

let intervalId
let statusTimeout

function escapeHtml(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character],
  )
}

function parseMinutes(value) {
  const [hour, minute] = value.split(':').map(Number)
  return hour * 60 + minute
}

function formatDate(value) {
  return value.split('-').reverse().join('/')
}

function formatClock(value) {
  return value.slice(0, 5)
}

function formatTime(date) {
  return timeFormat.format(date)
}

function hms(milliseconds) {
  const total = Math.max(0, Math.floor(milliseconds / 1000))
  const hours = String(Math.floor(total / 3600)).padStart(2, '0')
  const minutes = String(Math.floor((total % 3600) / 60)).padStart(2, '0')
  const seconds = String(total % 60).padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
}

function isoDuration(milliseconds) {
  const total = Math.max(0, Math.floor(milliseconds / 1000))
  return `PT${Math.floor(total / 3600)}H${Math.floor((total % 3600) / 60)}M${total % 60}S`
}

function words(milliseconds) {
  const minutes = Math.max(0, Math.ceil(milliseconds / 60000))
  if (minutes < 60) return `${minutes} minutos`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hours} h ${rest} min` : `${hours} h`
}

function goalColor(meta) {
  const key = String(meta.id_meta ?? meta.nombre)
  let hash = 0
  for (const character of key) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  }
  return `var(--goal-${(hash % GOAL_COLORS) + 1})`
}

function phaseText(phase) {
  if (phase === 'initial') return 'tiempo estipulado'
  if (phase === 'grace') return 'tiempo de gracia'
  if (phase === 'pending') return 'sin iniciar'
  return 'ventana cerrada'
}

function scheduledStart(subgoal) {
  const [year, month, day] = subgoal.fecha_programada.split('-').map(Number)
  const [hour, minute] = subgoal.horario_inicio.split(':').map(Number)
  return new Date(year, month - 1, day, hour, minute)
}

function findSubgoal() {
  const goals = preview ? demoGoals(demoPreviewTime) : listGoals()
  for (const entry of goals) {
    const subgoal = (entry.submetas ?? []).find(
      (item) => String(item.id_submeta) === String(id),
    )
    if (subgoal) return { ...entry, subgoal }
  }
  return null
}

function saveEntry(entry) {
  localStorage.setItem(
    `${STORE_PREFIX}${entry.meta.id_meta}`,
    JSON.stringify({ meta: entry.meta, submetas: entry.submetas }),
  )
}

function showStatus(message) {
  pageStatus.textContent = message
  pageStatus.hidden = false
  clearTimeout(statusTimeout)
  statusTimeout = setTimeout(() => {
    pageStatus.hidden = true
  }, 8000)
}

function buildWindow(meta, subgoal) {
  const total =
    parseMinutes(subgoal.horario_fin) - parseMinutes(subgoal.horario_inicio)
  const scheduled = scheduledStart(subgoal)
  const automatic = meta.modo_inicio === 'automatico'
  const start =
    subgoal.hora_inicio_real ? new Date(subgoal.hora_inicio_real)
    : automatic && subgoal.estado !== 'pendiente' ? scheduled
    : null
  const today = localToday()
  const isToday = subgoal.fecha_programada === today
  const base = {
    total,
    scheduled,
    start,
    live: false,
    phase: 'pending',
    elapsed: 0,
    remainingMs: total * 60000,
    fill: 0,
    timerHeading: 'Tiempo estipulado',
    timerText: '',
    explanation: '',
    evidenceLabel: `Evidencia desde las ${formatTime(new Date(scheduled.getTime() + total * 60000 * 0.8))} (80 %)`,
  }

  if (!start) {
    if (subgoal.estado === 'finalizada') {
      return {
        ...base,
        phase: 'closed',
        remainingMs: 0,
        timerText: 'Submeta finalizada.',
        explanation: 'Submeta finalizada.',
      }
    }
    if (subgoal.fecha_programada < today) {
      return {
        ...base,
        timerText: 'La fecha ya pasó y la submeta no se inició.',
        explanation: 'La fecha programada ya pasó y la submeta no se inició.',
      }
    }
    if (!isToday) {
      return {
        ...base,
        timerText: `Podrás iniciarla el ${formatDate(subgoal.fecha_programada)}.`,
        explanation: `Podrás iniciarla el ${formatDate(subgoal.fecha_programada)}; el reloj durará ${total / 60} h.`,
      }
    }
    if (automatic) {
      return {
        ...base,
        timerText: `Empezará sola a las ${formatClock(subgoal.horario_inicio)}.`,
        explanation: `Empezará sola a las ${formatClock(subgoal.horario_inicio)}; el reloj durará ${total / 60} h.`,
      }
    }
    return {
      ...base,
      timerText: 'Puedes iniciarla hoy a cualquier hora.',
      explanation: `Puedes iniciarla hoy a cualquier hora; el reloj durará ${total / 60} h.`,
    }
  }

  const end = new Date(start.getTime() + total * 60000)
  const graceEnd = new Date(end.getTime() + total * 6000)
  const evidenceFrom = new Date(start.getTime() + total * 60000 * 0.8)
  const now = preview ? demoPreviewTime : new Date()
  let phase
  let remainingMs
  let elapsed

  if (subgoal.estado === 'finalizada') {
    phase = 'closed'
    remainingMs = 0
    elapsed = 110
  } else if (now < end) {
    phase = 'initial'
    remainingMs = end.getTime() - now.getTime()
    elapsed =
      ((now.getTime() - start.getTime()) / (end.getTime() - start.getTime())) *
      100
  } else if (now < graceEnd) {
    phase = 'grace'
    remainingMs = graceEnd.getTime() - now.getTime()
    elapsed =
      100 +
      ((now.getTime() - end.getTime()) / (graceEnd.getTime() - end.getTime())) *
        10
  } else {
    phase = 'closed'
    remainingMs = 0
    elapsed = 110
  }

  const clamped = Math.min(110, Math.max(0, elapsed))
  const graceMinutes = Math.round(total * 0.1)
  const heading =
    phase === 'grace' || phase === 'closed' ?
      'Tiempo de gracia'
    : 'Tiempo estipulado'

  let timerText
  let explanation
  if (phase === 'initial') {
    timerText = `Quedan ${words(remainingMs)}. Termina a las ${formatTime(end)} (${timeZone}).`
    explanation =
      clamped >= 80 ?
        `Ya puedes enviar tu evidencia: pasó el 80 % del tiempo. Después de las ${formatTime(end)} hay ${graceMinutes} min de gracia.`
      : `La carga de evidencia se habilita a las ${formatTime(evidenceFrom)} (80 %).`
  } else if (phase === 'grace') {
    timerText = `Quedan ${words(remainingMs)} de gracia. Termina a las ${formatTime(graceEnd)} (${timeZone}).`
    explanation = `Estás en el tiempo de gracia (10 %). La carga de evidencia termina a las ${formatTime(graceEnd)}.`
  } else {
    timerText =
      subgoal.estado === 'finalizada' ?
        'Submeta finalizada.'
      : 'El tiempo de gracia terminó.'
    explanation = timerText
  }

  return {
    total,
    scheduled,
    start,
    live: subgoal.estado === 'en_curso',
    phase,
    elapsed: clamped,
    remainingMs,
    fill: (Math.min(clamped, 100) / 110) * 100,
    timerHeading: heading,
    timerText,
    explanation,
    evidenceLabel: `Evidencia desde las ${formatTime(evidenceFrom)} (80 %)`,
  }
}

function scoreText(subgoal) {
  if (subgoal.puntaje_obtenido != null)
    return `Final: ${subgoal.puntaje_obtenido}`
  if (subgoal.estado === 'finalizada') return 'Sin calificación'
  return 'Sin calificar aún'
}

function startText(meta, subgoal) {
  if (subgoal.hora_inicio_real) {
    const kind = meta.modo_inicio === 'automatico' ? 'Automático' : 'Manual'
    return `${kind}, a las ${formatTime(new Date(subgoal.hora_inicio_real))}`
  }
  if (meta.modo_inicio === 'automatico') {
    return `Automático, a las ${formatClock(subgoal.horario_inicio)}`
  }
  return 'Pendiente de inicio'
}

function startReason(meta, subgoal) {
  if (subgoal.estado !== 'pendiente') return ''
  if (meta.modo_inicio === 'automatico') {
    return 'Esta submeta empieza sola a su hora programada; no se inicia a mano.'
  }
  if (subgoal.fecha_programada > localToday()) {
    return `Podrás iniciarla el ${formatDate(subgoal.fecha_programada)}.`
  }
  if (subgoal.fecha_programada < localToday()) {
    return 'La fecha programada ya pasó y la submeta no se inició.'
  }
  return ''
}

function applyAutomaticStart(entry) {
  const { meta, subgoal } = entry
  if (subgoal.estado !== 'pendiente' || meta.modo_inicio !== 'automatico') {
    return false
  }
  const start = scheduledStart(subgoal)
  const total =
    parseMinutes(subgoal.horario_fin) - parseMinutes(subgoal.horario_inicio)
  const graceEnd = new Date(start.getTime() + total * 6000 + total * 60000)
  const now = new Date()
  if (now < start || now > graceEnd) return false
  subgoal.estado = 'en_curso'
  subgoal.hora_inicio_real = start.toISOString()
  saveEntry(entry)
  showStatus(`La submeta se inició automáticamente a las ${formatTime(start)}.`)
  return true
}

function notFound() {
  container.innerHTML = `
    <section class="card not-found">
      <h1>No encontramos esta submeta</h1>
      <p>Puede que se haya eliminado o que el enlace no sea válido.</p>
      <a class="btn" href="../agenda/">Volver a la agenda</a>
    </section>`
}

function render() {
  clearInterval(intervalId)
  const entry = findSubgoal()

  if (!entry) {
    notFound()
    return
  }

  if (!preview && applyAutomaticStart(entry)) {
    render()
    return
  }

  const { meta, subgoal } = entry
  const win = buildWindow(meta, subgoal)
  const canStart =
    subgoal.estado === 'pendiente' &&
    meta.modo_inicio === 'manual' &&
    subgoal.fecha_programada === localToday()
  const status = statuses[subgoal.estado]
  const title = subgoal.nombre || meta.nombre
  if (['carga', 'evaluacion', 'resultado'].includes(evidenceView)) {
    const back = document.querySelector('#detail-back')
    back.href = evidenceUrl(id)
    back.textContent = '‹ Volver a la submeta'

    function getWindow() {
      const current = findSubgoal()
      if (current?.meta.requiere_evidencia) return buildWindow(current.meta, current.subgoal)
      return { ...win, phase: 'closed', remainingMs: 0, timerText: 'La carga de evidencia ya no está disponible.' }
    }

    mountEvidenceFlow(container, {
      id,
      view: evidenceView,
      title,
      goal: meta.nombre,
      required: Boolean(meta.requiere_evidencia),
      getWindow,
      clock: hms,
      escape: escapeHtml,
    })
    return
  }
  const color = goalColor(meta)
  const percent = Math.round(Math.min(win.elapsed, 110))
  const valuetext = `${percent} %, ${phaseText(win.phase)}`
  const reason = startReason(meta, subgoal)

  container.innerHTML = `
    <section class="detail-layout">
      <section class="card summary-card" style="--goal-color: ${color}">
        <div class="badges">
          <span id="detail-state" class="badge ${badgeClass[subgoal.estado]}">
            <span aria-hidden="true">${status.icon}</span>${escapeHtml(status.label)}
          </span>
          <span class="badge badge--goal">${escapeHtml(meta.nombre)}</span>
        </div>
        <h1>${escapeHtml(title)}</h1>
        ${preview ? '<p class="muted">Datos de ejemplo</p>' : ''}
        <dl class="facts">
          <dt>Programada</dt>
          <dd>${formatDate(subgoal.fecha_programada)} · ${formatClock(subgoal.horario_inicio)}–${formatClock(subgoal.horario_fin)}</dd>
          <dt>Inicio</dt>
          <dd>${escapeHtml(startText(meta, subgoal))}</dd>
          <dt>Puntaje</dt>
          <dd id="detail-score">${escapeHtml(scoreText(subgoal))}</dd>
        </dl>
      </section>

      <aside class="card timer-card">
        <h2>${win.timerHeading}</h2>
        <p class="timer-value"><time id="timer-value" datetime="${isoDuration(win.remainingMs)}">${hms(win.remainingMs)}</time></p>
        <p class="timer-text" id="timer-text">${escapeHtml(win.timerText)}</p>
      </aside>

      <section class="card window-card">
        <h2>Ventana de tiempo</h2>
        <div class="progress-head">
          <span>${escapeHtml(win.evidenceLabel)}</span>
          <span id="progress-percent">${percent} %</span>
        </div>
        <div
          class="progress"
          id="progress-bar"
          role="progressbar"
          aria-valuemin="0"
          aria-valuemax="110"
          aria-valuenow="${percent}"
          aria-valuetext="${escapeHtml(valuetext)}"
        >
          <div class="progress-fill" id="progress-fill" style="width: ${win.fill}%"></div>
          <div class="progress-grace"></div>
          <div class="progress-marker" aria-hidden="true"></div>
        </div>
        <ul class="progress-legend">
          <li><span class="swatch" aria-hidden="true"></span>Tiempo estipulado</li>
          <li><span class="swatch swatch--grace" aria-hidden="true"></span>Tiempo de gracia (10 %)</li>
          <li><span class="swatch swatch--marker" aria-hidden="true"></span>Evidencia desde el 80 %</li>
        </ul>
        <p class="muted" id="window-explanation">${escapeHtml(win.explanation)}</p>
      </section>

      <section class="card shipments-card" ${meta.requiere_evidencia && !preview ? '' : 'hidden'}>
        <h2>Envíos</h2>
        <div class="shipment">
          <div>
            <strong>Envío 1</strong>
            <p>Estado del primer archivo.</p>
          </div>
          <span class="badge badge--neutral" data-shipment="1">Sin consultar</span>
        </div>
        <div class="shipment">
          <div>
            <strong>Envío 2</strong>
            <p>Se habilita solo si tu primer envío es Incoherente o Inválida; vale la mitad.</p>
          </div>
          <span class="badge badge--neutral" data-shipment="2">Sin consultar</span>
        </div>
      </section>

      <section class="card actions-card" ${preview ? 'hidden' : ''}>
        <h2>Acciones</h2>
        <div class="actions">
          ${
            canStart ?
              '<button class="btn btn-primary" type="button" id="start">Iniciar submeta</button>'
            : ''
          }
          <a class="btn evidence-detail-action" href="${evidenceUrl(id, 'carga')}" id="evidence-upload" hidden>Cargar evidencia</a>
          <button class="btn evidence-detail-action" type="button" id="evidence-disabled" disabled aria-describedby="evidence-reason">Cargar evidencia</button>
          <p class="reason" id="evidence-reason"></p>
          <a class="btn evidence-detail-action" href="${evidenceUrl(id, 'evaluacion')}" id="evidence-evaluation" hidden>Consultar evaluación</a>
          <a class="btn evidence-detail-action" href="${evidenceUrl(id, 'resultado')}" id="evidence-result" hidden>Ver resultado</a>
          <button class="btn" type="button" disabled aria-describedby="pomodoro-reason">
            Abrir Pomodoro
          </button>
          <p class="reason" id="pomodoro-reason">Disponible próximamente.</p>
        </div>
        ${reason ? `<p class="reason">${escapeHtml(reason)}</p>` : ''}
      </section>
    </section>`

  if (preview) return

  container.querySelector('#start')?.addEventListener('click', () => {
    const current = findSubgoal()
    if (!current) return
    current.subgoal.estado = 'en_curso'
    current.subgoal.hora_inicio_real = new Date().toISOString()
    saveEntry(current)
    showStatus('Submeta iniciada. El reloj ya está corriendo.')
    render()
  })

  const evidenceAction = container.querySelector('#evidence-upload')
  const evidenceDisabled = container.querySelector('#evidence-disabled')
  const evidenceReason = container.querySelector('#evidence-reason')
  const evaluationAction = container.querySelector('#evidence-evaluation')
  const resultAction = container.querySelector('#evidence-result')
  const detailScore = container.querySelector('#detail-score')
  let snapshot
  let reading = false
  let readError = ''

  function updateEvidence(window) {
    const { attempt, reason } = uploadEligibility({
      required: Boolean(meta.requiere_evidencia),
      window,
      ...snapshot,
    })
    const canOpen = Boolean(attempt) && (!evidenceService.available || (Boolean(snapshot) && !readError))
    evidenceAction.hidden = !canOpen
    evidenceAction.textContent = attempt === 2 ? 'Enviar segunda evidencia' : 'Cargar evidencia'
    evidenceDisabled.hidden = canOpen
    const message = reason || readError || (
      !evidenceService.available ? unavailableMessage
      : !snapshot ? 'Consultando los envíos…'
      : !snapshot.consent ? consentMessage
      : ''
    )
    evidenceReason.hidden = !message
    if (evidenceReason.textContent !== message) evidenceReason.textContent = message
    if (snapshot && !snapshot.result && meta.requiere_evidencia) {
      const showProvisional = snapshot.submissions.length || window.phase === 'grace'
      detailScore.textContent = showProvisional
        ? `Provisional: ${provisionalPoints(snapshot.submissions)}`
        : scoreText(subgoal)
    }
  }

  async function readEvidence() {
    if (!meta.requiere_evidencia || !evidenceService.available || reading) return
    reading = true
    try {
      const next = await evidenceService.read(id)
      if (!evidenceAction.isConnected) return
      snapshot = next
      readError = ''
      for (const attempt of [1, 2]) {
        const shipment = next.submissions.find((submission) => submission.attempt === attempt)
        container.querySelector(`[data-shipment="${attempt}"]`).textContent =
          shipment?.status === 'evaluated' ? verdictLabels[shipment.verdict]
          : shipment ? evaluationLabels[shipment.status] : 'Sin envío'
      }
      evaluationAction.hidden = !next.submissions.length
      resultAction.hidden = !next.result
      if (next.result) {
        clearInterval(intervalId)
        detailScore.textContent = `Final: ${next.result.score}`
        const detailState = container.querySelector('#detail-state')
        detailState.className = 'badge badge--done'
        detailState.textContent = statuses.finalizada.label
        const timer = container.querySelector('#timer-value')
        timer.textContent = hms(0)
        timer.dateTime = isoDuration(0)
        container.querySelector('#timer-text').textContent = 'Submeta finalizada.'
        container.querySelector('#window-explanation').textContent = 'La submeta ya finalizó.'
      }
      updateEvidence(buildWindow(meta, subgoal))
    } catch (error) {
      if (evidenceAction.isConnected) {
        readError = serviceMessage(error, 'No pudimos consultar los envíos de esta submeta.')
        updateEvidence(buildWindow(meta, subgoal))
      }
    } finally {
      reading = false
    }
  }

  updateEvidence(win)
  readEvidence()

  if (win.live || (meta.requiere_evidencia && evidenceService.available)) {
    const phase = win.phase
    let ticks = 0
    intervalId = setInterval(() => {
      const current = findSubgoal()
      if (!current) {
        clearInterval(intervalId)
        return
      }
      const next = buildWindow(current.meta, current.subgoal)
      if (win.live && (!next.live || next.phase !== phase)) {
        render()
        return
      }
      updateEvidence(next)
      if (++ticks % 4 === 0 && !snapshot?.result) readEvidence()
      if (!next.live) return
      const timerValue = container.querySelector('#timer-value')
      const timerText = container.querySelector('#timer-text')
      const bar = container.querySelector('#progress-bar')
      const fill = container.querySelector('#progress-fill')
      const percentLabel = container.querySelector('#progress-percent')
      const nextPercent = Math.round(Math.min(next.elapsed, 110))
      if (!timerValue || !timerText || !bar || !fill || !percentLabel) return
      timerValue.textContent = hms(next.remainingMs)
      timerValue.dateTime = isoDuration(next.remainingMs)
      timerText.textContent = next.timerText
      fill.style.width = `${next.fill}%`
      bar.setAttribute('aria-valuenow', String(nextPercent))
      bar.setAttribute(
        'aria-valuetext',
        `${nextPercent} %, ${phaseText(next.phase)}`,
      )
      percentLabel.textContent = `${nextPercent} %`
    }, 1000)
  }
}

render()
