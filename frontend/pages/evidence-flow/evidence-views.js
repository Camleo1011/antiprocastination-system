import { consentMessage } from './evidence-service.js'
import {
  acceptedFiles,
  evaluationLabels,
  evidenceUrl,
  formats,
  possiblePoints,
  provisionalPoints,
  retryable,
  submissionPoints,
  totalPoints,
  twoAttemptCap,
  verdictLabels,
  windowLabels,
} from './evidence-model.js'

const agendaLink = '<a class="btn btn-primary" href="../agenda/">Volver a la agenda</a>'
const number = new Intl.NumberFormat('es-CO')
const time = new Intl.DateTimeFormat('es-CO', { hour: '2-digit', minute: '2-digit', hour12: false })

function receipt(submission) {
  const phase = windowLabels[submission.window]
  return `${phase} · ${time.format(new Date(submission.receivedAt))}`
}

function pointsTable(attempt, phase) {
  return Object.entries(verdictLabels).map(([verdict, label]) => `
    <dt>${label}</dt><dd>${possiblePoints(attempt, phase, verdict)} puntos</dd>`).join('')
}

export function unavailableView(message) {
  return `<section class="card evidence-notice" role="status"><p>${message}</p></section>`
}

export function uploadView({ attempt, first, id, title, window, clock, escape }) {
  return `
    <h1 tabindex="-1">Cargar evidencia</h1>
    <p class="muted">Envío ${attempt} de 2 · ${escape(title)}${first ? ` · Primer envío: ${receipt(first)}` : ''}</p>
    <div class="evidence-grid">
      <div class="evidence-notice" data-window-notice>
        <strong data-window-phase></strong>
        <p data-window-points></p>
      </div>
      <aside class="card evidence-clock" aria-label="Tiempo restante">
        <h2 data-clock-heading>${escape(window.timerHeading)}</h2>
        <p class="timer-value"><time data-clock>${clock(window.remainingMs)}</time></p>
        <p class="timer-text" data-clock-text>${escape(window.timerText)}</p>
      </aside>
      <form class="card evidence-form" novalidate>
        <h2>Tu archivo</h2>
        <fieldset>
          <div class="evidence-drop">
            <label for="evidence-file">Elige un archivo o arrástralo aquí</label>
            <input id="evidence-file" type="file" accept="${acceptedFiles}" aria-describedby="file-rules file-error">
          </div>
          <div class="evidence-file-row" hidden>
            <span data-file-name></span>
            <button type="button" class="btn" data-remove>Quitar</button>
          </div>
          <p class="muted" id="file-rules">Un archivo por envío · máximo 25 MiB. Formatos: ${formats}.</p>
          <ul class="muted evidence-rules">
            <li>Word y Excel se convierten a texto y pierden las imágenes y el formato.</li>
            <li>Del GIF se evalúa solo el primer fotograma.</li>
            <li>El servidor retira los metadatos EXIF de las imágenes antes de evaluarlas.</li>
            <li>Un archivo vacío, dañado o ilegible se rechaza sin consumir el envío.</li>
          </ul>
          <p class="evidence-error" id="file-error" role="alert"></p>
          <label class="evidence-confirm"><input type="checkbox" required> Voy a usar mi envío ${attempt} de 2</label>
        </fieldset>
        <p class="evidence-error" data-action-error role="alert"></p>
        <p data-operation role="status"></p>
        <div class="evidence-actions">
          <button class="btn btn-primary" type="submit">Enviar evidencia</button>
          <button class="btn" type="button" data-refresh-upload hidden>Consultar envíos</button>
          <a class="btn" href="${evidenceUrl(id, attempt === 2 ? 'evaluacion' : undefined)}">Cancelar</a>
        </div>
      </form>
      <aside class="evidence-aside">
        <section class="card">
          <h2>Ventana de tiempo</h2>
          <p class="muted">${escape(window.evidenceLabel)}</p>
          <progress aria-label="Ventana de tiempo de la submeta" max="110" value="${window.elapsed}"></progress>
          <p class="muted">Tiempo estipulado y tiempo de gracia (10 %)</p>
        </section>
        <section class="card">
          <h2>Puntos posibles ahora</h2>
          <dl class="evidence-facts" data-points-table>${pointsTable(attempt, window.phase)}</dl>
        </section>
      </aside>
    </div>`
}

export function updateUploadWindow(root, attempt, window, clock) {
  root.querySelector('[data-clock-heading]').textContent = window.timerHeading
  root.querySelector('[data-clock]').textContent = clock(window.remainingMs)
  root.querySelector('[data-clock-text]').textContent = window.timerText
  root.querySelector('progress').value = window.elapsed
  const notice = root.querySelector('[data-window-notice]')
  if (notice.dataset.phase === window.phase) return
  notice.dataset.phase = window.phase
  const open = ['initial', 'grace'].includes(window.phase)
  root.querySelector('[data-window-phase]').textContent =
    window.phase === 'grace' ? 'Estás en el tiempo de gracia'
    : window.phase === 'initial' ? 'Estás en el tiempo estipulado'
    : 'La ventana de envío terminó'
  const excellent = possiblePoints(attempt, window.phase, 'excellent')
  const incoherent = possiblePoints(attempt, window.phase, 'incoherent')
  root.querySelector('[data-window-points]').textContent = open
    ? `Excelente: ${excellent}, Incoherente: ${incoherent}, Inválida: 0 puntos.` : ''
  root.querySelector('[data-points-table]').innerHTML = open
    ? pointsTable(attempt, window.phase) : '<dt>Envíos cerrados</dt>'
}

export function evaluationView({ snapshot, eligibility, id, escape, stale }) {
  const { submissions, result } = snapshot
  if (!submissions.length) {
    return `<p class="muted">Todavía no hay evidencias enviadas.</p>
      <div class="evidence-actions">
        ${eligibility.attempt && !stale ? `<a class="btn btn-primary" href="${evidenceUrl(id, 'carga')}">Cargar evidencia</a>` : ''}
        <a class="btn" href="${evidenceUrl(id)}">Volver a la submeta</a>
      </div>`
  }
  const cards = submissions.map((submission) => `
    <section class="card evidence-evaluation">
      <h2>Envío ${submission.attempt} · ${escape(submission.fileName)}</h2>
      <div class="badges">
        <span class="badge badge--${submission.status === 'evaluated' ? 'done' : 'pending'}">${evaluationLabels[submission.status]}</span>
        ${submission.status === 'evaluated' ? `<span class="badge badge--neutral">${verdictLabels[submission.verdict]}</span>` : ''}
      </div>
      <dl class="evidence-facts">
        <dt>Recibido</dt><dd>${receipt(submission)}</dd>
        ${submission.status === 'evaluated' ? `<dt>Puntos obtenidos</dt><dd>${submissionPoints(submission)}</dd>` : ''}
      </dl>
      ${submission.status === 'evaluated' ? `<p><strong>Justificación</strong> · ${escape(submission.justification)}</p>` : ''}
      ${submission.status === 'pending' ? '<p>Evaluando tu evidencia. Puedes volver a la submeta y consultar el estado más tarde.</p>' : ''}
      ${retryable(submission, result) ? `<p>La evaluación falló. Puedes evaluar el mismo archivo otra vez sin gastar otro envío.</p>
        ${snapshot.consent
          ? `<button class="btn btn-primary" type="button" data-retry="${escape(submission.id)}" ${stale ? 'disabled' : ''}>Reintentar evaluación</button>`
          : `<p class="muted">${consentMessage}</p>`}` : ''}
    </section>`).join('')
  const active = submissions.find((submission) => submission.status === 'pending')
  const information = active ? `El envío ${active.attempt} se está evaluando.`
    : eligibility.attempt === 2 && !stale ? 'Puedes enviar una segunda evidencia. Sus puntos valen la mitad.'
    : ''
  return `${information ? `<p class="evidence-notice">${information}</p>` : ''}
    <div class="evidence-evaluation-grid">${cards}</div>
    <p class="muted">${result ? `Puntaje final: ${result.score}` : `Puntaje provisional: ${provisionalPoints(submissions)}`}</p>
    <div class="evidence-actions">
      ${eligibility.attempt === 2 && !stale ? `<a class="btn btn-primary" href="${evidenceUrl(id, 'carga')}">Enviar segunda evidencia</a>` : ''}
      ${result ? `<a class="btn btn-primary" href="${evidenceUrl(id, 'resultado')}">Ver resultado</a>` : ''}
      <a class="btn" href="${evidenceUrl(id)}">Volver a la submeta</a>
    </div>`
}

export function resultView({ snapshot, id, title, goal, escape }) {
  const { submissions, result } = snapshot
  if (!result) {
    return `<p class="muted">El resultado final todavía no está disponible.</p>
      <div class="evidence-actions">${submissions.length ? `<a class="btn" href="${evidenceUrl(id, 'evaluacion')}">Consultar evaluación</a>` : ''}${agendaLink}</div>`
  }
  const two = submissions.length === 2
  const sum = totalPoints(submissions)
  const { score, progress } = result
  const { totalScore, streakDays, achievement } = progress ?? {}
  return `
    <p class="muted">${escape(title)} · ${escape(goal)} · Finalizada</p>
    ${achievement ? `<p class="evidence-notice">Logro nuevo · ${escape(achievement)}</p>` : ''}
    <div class="evidence-result-grid">
      <div class="evidence-result-column">
      <section class="card evidence-score">
        <h2>Puntaje final</h2><p class="timer-value">${number.format(score)}</p><p>puntos</p>
        ${two ? `<p class="muted">Con dos envíos el máximo es ${twoAttemptCap} puntos.</p>` : ''}
      </section>
      <section class="card">
        <h2>Desglose</h2>
        ${submissions.length ? submissions.map((submission) => `<div class="evidence-breakdown">
          <div><strong>Envío ${submission.attempt}${submission.attempt === 2 ? ' (vale la mitad)' : ''}</strong>
          <p class="muted">${receipt(submission)}</p></div>
          <div>${submission.status === 'evaluated' ? verdictLabels[submission.verdict] : evaluationLabels[submission.status]}
          <p>${submissionPoints(submission)} puntos</p></div>
        </div>`).join('') : '<p class="muted">No se recibieron evidencias.</p>'}
        <dl class="evidence-facts">
          ${two ? `<dt>Suma de los dos envíos</dt><dd>${sum} puntos</dd><dt>Tope con dos envíos</dt><dd>${twoAttemptCap} puntos</dd>` : ''}
          <dt><strong>Puntaje final</strong></dt><dd><strong>${score} puntos</strong></dd>
        </dl>
      </section>
      </div>
      <div class="evidence-result-column">
      <section class="card">
        <h2>Cómo se puntúa</h2>
        <dl class="evidence-facts">
          <dt>Excelente</dt><dd>100 puntos en el primer envío del periodo inicial. 50 en gracia o en el segundo envío.</dd>
          <dt>Incoherente</dt><dd>50 puntos en el primer envío del periodo inicial. 25 en gracia o en el segundo envío.</dd>
          <dt>Inválida</dt><dd>0 puntos en cualquier envío.</dd>
        </dl>
      </section>
      ${Number.isInteger(totalScore) || Number.isInteger(streakDays) || achievement ? `<section class="card">
        <h2>Tu avance</h2><dl class="evidence-facts">
          ${Number.isInteger(totalScore) ? `<dt>Puntaje acumulado</dt><dd>${number.format(totalScore)} puntos</dd>` : ''}
          ${Number.isInteger(streakDays) ? `<dt>Racha</dt><dd>${number.format(streakDays)} ${streakDays === 1 ? 'día' : 'días'}</dd>` : ''}
          ${achievement ? `<dt>Logro nuevo</dt><dd>${escape(achievement)}</dd>` : ''}
        </dl>
      </section>` : ''}
      </div>
    </div>
    <div class="evidence-actions">${agendaLink}</div>`
}
