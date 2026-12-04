import {
  canViewPersistentErrors,
  getPersistentError,
} from '../../admin-store.js'
import {
  escapeHtml,
  formatDate,
  formatTime,
  mountAdminLayout,
} from '../../admin-ui.js'

const id = new URLSearchParams(location.search).get('id')
const { main, level, base } = mountAdminLayout({
  active: 'persistentErrors',
  base: '../../',
})
const record = getPersistentError(id)
const dateTime = new Intl.DateTimeFormat('es-CO', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

function evidenceBadge(evidence) {
  if (evidence.estado === 'Error persistente') {
    return '<span class="admin-badge admin-badge--danger"><span aria-hidden="true">!</span>Error persistente</span>'
  }
  const config = {
    Excelente: {
      className: 'admin-badge--done',
      icon: '✓',
    },
    Incoherente: {
      className: 'admin-badge--warning',
      icon: '△',
    },
    Inválida: {
      className: 'admin-badge--danger',
      icon: '✕',
    },
  }
  const badge = config[evidence.dictamen] ?? {
    className: 'admin-badge--neutral',
    icon: '—',
  }
  return `<span class="admin-badge ${badge.className}"><span aria-hidden="true">${badge.icon}</span>${escapeHtml(evidence.dictamen ?? 'Sin dictamen')}</span>`
}

function evidenceText(evidence) {
  if (evidence.estado === 'Error persistente') {
    return 'Sin dictamen desde hace 48 h o más'
  }
  if (evidence.puntos == null) return 'Sin dictamen'
  return `Dictamen: ${evidence.dictamen} · ${evidence.puntos} puntos`
}

function renderNotFound() {
  main.innerHTML = `
    <a class="admin-back" href="${base}persistent-errors/">‹ Evaluaciones en error persistente</a>
    <div class="admin-empty">
      <h1>No encontramos la evaluación</h1>
      <p>Puede que ya se haya resuelto o que el enlace no sea válido.</p>
      <a class="admin-button" href="${base}persistent-errors/">Volver al listado</a>
    </div>`
}

function renderDenied() {
  main.innerHTML = `
    <a class="admin-back" href="${base}persistent-errors/">‹ Evaluaciones en error persistente</a>
    <div class="admin-denied" role="alert">
      <h1>Sección no disponible para tu nivel</h1>
      <p>Tu nivel de acceso no permite cerrar submetas desde administración.</p>
      <a class="admin-button" href="${base}persistent-errors/">Volver al listado</a>
    </div>`
}

if (!canViewPersistentErrors(level)) {
  renderDenied()
} else if (!record) {
  renderNotFound()
} else {
  main.innerHTML = `
    <a class="admin-back" href="${base}persistent-errors/">‹ Evaluaciones en error persistente</a>
    <h1>Cierre administrativo</h1>
    <p class="admin-subtitle">Revisa la submeta antes de cerrarla con el puntaje provisional.</p>

    <div class="admin-detail-grid">
      <div class="admin-detail-main">
        <section class="admin-card" aria-labelledby="closure-data-title">
          <h2 id="closure-data-title">Submeta</h2>
          <dl class="admin-facts">
            <dt>Usuario</dt>
            <dd>${escapeHtml(record.usuario)}</dd>
            <dt>Correo</dt>
            <dd>${escapeHtml(record.correo)}</dd>
            <dt>Meta</dt>
            <dd>${escapeHtml(record.meta)}</dd>
            <dt>Submeta</dt>
            <dd>${escapeHtml(record.submeta)}</dd>
            <dt>Programada</dt>
            <dd>${formatDate(record.fecha_programada)} · ${formatTime(`2000-01-01T${record.horario_inicio}:00`)}–${formatTime(`2000-01-01T${record.horario_fin}:00`)}</dd>
            <dt>En Error desde</dt>
            <dd>${dateTime.format(new Date(record.error_desde))} (${record.horas} h)</dd>
          </dl>
        </section>

        <section class="admin-card" aria-labelledby="closure-evidence-title">
          <h2 id="closure-evidence-title">Evidencias</h2>
          <ul class="admin-evidence-list">
            ${record.evidencias
              .map(
                (evidence) => `
              <li class="admin-evidence-item">
                <div>
                  <strong>Envío ${evidence.envio} · ${escapeHtml(evidence.archivo)}</strong>
                  <p>${escapeHtml(evidenceText(evidence))}</p>
                </div>
                ${evidenceBadge(evidence)}
              </li>`,
              )
              .join('')}
          </ul>
        </section>
      </div>

      <aside class="admin-detail-side">
        <section class="admin-card" aria-labelledby="closure-consequences-title">
          <h2 id="closure-consequences-title">Consecuencias del cierre</h2>
          <p class="admin-provisional">
            <strong>${record.puntaje_provisional}</strong>
            <span>puntos</span>
          </p>
          <p class="admin-note">
            Se sumará al acumulado del usuario una sola vez.
          </p>
          <p class="admin-note">
            El usuario ya no podrá reintentar. No cuenta como acierto en el primer envío ni activa el día.
          </p>
          <p class="admin-note">
            Esta acción cierra la submeta y no se puede deshacer. Se te pedirá confirmación.
          </p>
          <div class="admin-closure-actions">
            <button
              class="admin-button admin-button--danger"
              type="button"
              id="close-submeta"
              disabled
              title="Disponible próximamente"
            >
              Cerrar submeta con el puntaje provisional
            </button>
            <p class="admin-action-reason">
              La confirmación se habilitará en PAN-046.
            </p>
            <a class="admin-button" href="${base}persistent-errors/">Volver</a>
          </div>
        </section>
      </aside>
    </div>`
}
