import { isDemo } from '../shared/demo-mode.js'
import { demoEvidenceAdapter } from './demo-evidence.js'
import { evaluationLabels, needsRectification, provisionalPoints, retryable, validateFile, verdictLabels, windowLabels } from './evidence-model.js'

export const unavailableMessage = 'El servicio de evidencia aún no está disponible.'
export const consentMessage = 'Para continuar necesitas la aceptación registrada del aviso de IA. El aviso aún no está disponible en esta versión.'

const messages = {
  401: 'Tu sesión venció. Vuelve a iniciar sesión.',
  403: 'La operación requiere autorización. Comprueba tu sesión y el consentimiento de IA.',
  404: 'La submeta o la evidencia ya no está disponible.',
  409: 'Cambió el estado de la submeta o de la evidencia. Revisa el estado actualizado.',
  413: 'El archivo supera los 25 MiB.',
  415: 'El formato del archivo no es compatible o no coincide con su contenido.',
  422: 'El archivo está vacío, dañado o no se pudo leer. Elige otro archivo.',
  429: 'El servicio está ocupado. Vuelve a consultar en unos instantes.',
}

export function serviceMessage(error, fallback) {
  if (error?.code === 'unavailable') return unavailableMessage
  if (error?.code === 'consent') return consentMessage
  if (error?.code === 'contract') return 'El servicio devolvió datos de evidencia incompatibles.'
  return Number.isInteger(error?.status) ? messages[error.status] ?? fallback : fallback
}

function contractFailure() {
  return Object.assign(new Error('Invalid evidence adapter response'), { code: 'contract' })
}

function validateSnapshot(snapshot) {
  if (!Array.isArray(snapshot?.submissions) ||
      snapshot.submissions.length > 2 ||
      typeof snapshot.consent !== 'boolean' ||
      !Object.hasOwn(snapshot, 'result')) throw contractFailure()

  const submissions = [...snapshot.submissions].sort((a, b) => a?.attempt - b?.attempt)
  if (submissions.some((entry, index) =>
    !entry || entry.attempt !== index + 1 ||
    typeof entry.id !== 'string' || !entry.id ||
    typeof entry.fileName !== 'string' ||
    typeof entry.receivedAt !== 'string' || !Number.isFinite(Date.parse(entry.receivedAt)) ||
    !Object.hasOwn(windowLabels, entry.window) || !Object.hasOwn(evaluationLabels, entry.status) ||
    (entry.status === 'evaluated' &&
      (!Object.hasOwn(verdictLabels, entry.verdict) || typeof entry.justification !== 'string'))
  ) || new Set(submissions.map(({ id }) => id)).size !== submissions.length) throw contractFailure()

  const { result } = snapshot
  if (result !== null &&
      (!Number.isInteger(result?.score) || result.score !== provisionalPoints(submissions) ||
       submissions.some((entry) => entry.status === 'pending'))) throw contractFailure()

  return { ...snapshot, submissions }
}

/**
 * Contrato interno, sin dependencia de HTTP. El adaptador valida sesión, propiedad,
 * consentimiento vigente y reglas de negocio en el servicio real.
 *
 * read(subgoalId), submit(subgoalId, file, attempt), retry(subgoalId, evidenceId)
 * devuelven la instantánea vigente: { consent: boolean, submissions, result }.
 * submit confirma la evidencia persistida en el intento solicitado y retry conserva
 * su id. Un fallo puede exponer status (código HTTP) o code: 'consent'.
 * submissions: { id, attempt, fileName, receivedAt (ISO con zona), window, status,
 *                verdict, justification }. Dictamen y justificación solo en evaluated.
 * result: null mientras siga abierta; al cerrar, { score, progress? }.
 * progress puede incluir totalScore, streakDays y achievement, confirmados por el servicio.
 */
export function createEvidenceService(adapter) {
  const available = ['read', 'submit', 'retry'].every((method) => typeof adapter?.[method] === 'function')

  async function call(method, ...args) {
    if (!available) throw Object.assign(new Error(unavailableMessage), { code: 'unavailable' })
    return validateSnapshot(await adapter[method](...args))
  }

  function requireConsent(snapshot) {
    if (snapshot?.consent !== true) {
      throw Object.assign(new Error(consentMessage), { code: 'consent' })
    }
  }

  return {
    available,
    read: (id) => call('read', id),
    async submit(id, file, attempt, snapshot) {
      requireConsent(snapshot)
      const error = validateFile(file)
      if (error) throw new Error(error)
      if (![1, 2].includes(attempt) || snapshot?.result || snapshot.submissions.length !== attempt - 1 ||
          (attempt === 2 && !needsRectification(snapshot.submissions[0]))) {
        throw Object.assign(new Error('Upload state changed'), { status: 409 })
      }
      const next = await call('submit', id, file, attempt)
      if (!next.submissions.some((submission) => submission.attempt === attempt)) throw contractFailure()
      return next
    },
    async retry(id, evidenceId, snapshot) {
      requireConsent(snapshot)
      if (!retryable(snapshot.submissions.find(({ id }) => id === evidenceId), snapshot.result)) {
        throw Object.assign(new Error('Evaluation state changed'), { status: 409 })
      }
      const next = await call('retry', id, evidenceId)
      if (!next.submissions.some((submission) => submission.id === evidenceId)) throw contractFailure()
      return next
    },
  }
}

// El anfitrión puede instalar un adaptador antes de cargar la entrada de submeta.
export const evidenceService = createEvidenceService(
  isDemo() ? demoEvidenceAdapter : globalThis.focusStrikeEvidenceAdapter,
)
