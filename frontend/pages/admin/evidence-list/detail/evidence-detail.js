import { escapeHtml } from '../../admin-ui.js'
import { stateBadge, verdictBadge } from '../evidence-list.js'

const imageTypes = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
])

export async function mountEvidenceDetail(
  main,
  { back, id, allowed, demo, loadEvidence, loadFile },
) {
  const backLink = `<a class="admin-back evidence-back" href="${escapeHtml(back)}">‹ Evidencias</a>`

  function message(title, text) {
    main.innerHTML = `${backLink}<h1>Detalle de evidencia</h1>
      <section class="admin-empty" role="status"><h2>${title}</h2><p>${text}</p></section>`
  }

  if (!allowed)
    return message(
      'Acceso restringido',
      'Se requiere un nivel de administración para consultar evidencias.',
    )
  if (!id)
    return message(
      'Evidencia no encontrada',
      'Selecciona un envío desde el listado.',
    )
  if (!loadEvidence)
    return message(
      'Detalle no disponible',
      'El detalle estará disponible cuando se conecte el servicio de evidencias.',
    )

  message('Cargando evidencia…', '')
  let evidence
  try {
    evidence = await loadEvidence(id)
  } catch {
    return message(
      'No se pudo consultar la evidencia',
      'Vuelve al listado e inténtalo de nuevo.',
    )
  }

  if (!evidence)
    return message(
      'Evidencia no encontrada',
      'El envío solicitado ya no está disponible.',
    )

  const {
    usuario,
    submeta,
    intento,
    ventana,
    estado,
    dictamen,
    justificacion,
    archivo,
  } = evidence
  main.innerHTML = `
    ${backLink}
    <h1>Evidencia de ${escapeHtml(usuario)}</h1>
    ${demo ? '<p class="admin-note">Datos de ejemplo del cierre administrativo.</p>' : ''}
    <aside class="evidence-privacy" aria-labelledby="evidence-privacy-title">
      <strong id="evidence-privacy-title">Contenido privado</strong>
      <p>Es contenido privado del usuario. Evita compartirlo o copiarlo fuera de la herramienta.</p>
    </aside>
    <div class="evidence-detail-grid">
      <div>
        <section class="admin-card" aria-labelledby="evidence-send-title">
          <h2 id="evidence-send-title">Envío</h2>
          <dl class="admin-facts">
            <dt>Usuario</dt><dd>${escapeHtml(usuario)}</dd>
            <dt>Submeta</dt><dd>${escapeHtml(submeta)}</dd>
            <dt>Envío</dt><dd>${escapeHtml(intento)}.º</dd>
            <dt>Ventana</dt><dd>${escapeHtml(ventana || 'Sin información')}</dd>
            <dt>Estado</dt><dd>${stateBadge(estado)}</dd>
            <dt>Dictamen</dt><dd>${verdictBadge(dictamen)}</dd>
          </dl>
        </section>
        <section class="admin-card" aria-labelledby="evidence-verdict-title">
          <h2 id="evidence-verdict-title">Justificación</h2>
          <p>${escapeHtml(justificacion || 'Sin justificación disponible.')}</p>
          ${verdictBadge(dictamen)}
        </section>
      </div>
      <div>
        <section class="admin-card" aria-labelledby="evidence-file-title">
          <h2 id="evidence-file-title">Archivo</h2>
          <p class="evidence-filename"><strong>${escapeHtml(archivo || 'Sin nombre de archivo')}</strong></p>
          <div data-evidence-file></div>
          <p class="admin-note">Los documentos de Word y Excel están disponibles como descarga del original.</p>
        </section>
      </div>
    </div>`

  const file = main.querySelector('[data-evidence-file]')
  const status = document.createElement('p')
  status.className = 'admin-note'
  status.setAttribute('role', 'status')
  file.append(status)

  if (!loadFile || !archivo) {
    status.textContent = 'El archivo original no está disponible.'
    return
  }

  status.textContent = 'Cargando archivo…'
  try {
    const blob = await loadFile(id)
    if (!(blob instanceof Blob) || !blob.size)
      throw Error('Archivo no disponible')
    const url = URL.createObjectURL(blob)
    window.addEventListener('pagehide', (event) => {
      if (!event.persisted) URL.revokeObjectURL(url)
    })
    if (imageTypes.has(blob.type)) {
      const preview = document.createElement('img')
      preview.className = 'evidence-preview'
      preview.alt = `Vista previa de ${archivo}`
      preview.src = url
      file.append(preview)
      preview.addEventListener(
        'error',
        () => {
          preview.remove()
          status.textContent = 'Vista previa no disponible.'
        },
        { once: true },
      )
    }
    status.textContent = new Intl.NumberFormat('es-CO', {
      style: 'unit',
      unit: 'kilobyte',
      maximumFractionDigits: 1,
    }).format(blob.size / 1000)
    const download = document.createElement('a')
    download.className = 'admin-action'
    download.href = url
    download.download = archivo
    download.textContent = 'Descargar archivo'
    file.append(download)
  } catch {
    status.textContent = 'No se pudo obtener el archivo original.'
  }
}
