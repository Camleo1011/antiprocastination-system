const extensions = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'txt', 'pdf', 'docx', 'doc', 'xlsx', 'xls']

export const maxFileBytes = 25 * 1024 * 1024
export const acceptedFiles = extensions.map((extension) => `.${extension}`).join(',')
export const formats = extensions.map((extension) => extension.toUpperCase()).join(', ')
export const twoAttemptCap = 90

export const evaluationLabels = {
  pending: 'En evaluación',
  evaluated: 'Evaluada',
  error: 'Error',
}

export const verdictLabels = {
  excellent: 'Excelente',
  incoherent: 'Incoherente',
  invalid: 'Inválida',
}

export const windowLabels = {
  initial: 'Periodo inicial',
  grace: 'Tiempo de gracia',
}

const initialPoints = { excellent: 100, incoherent: 50, invalid: 0 }

export function evidenceUrl(id, view) {
  const query = new URLSearchParams({ id })
  if (view) query.set('evidence', view)
  return `./index.html?${query}`
}

export function validateFile(file) {
  if (!file) return 'Elige un archivo.'
  if (!file.size) return 'El archivo está vacío. Elige otro archivo.'
  if (file.size > maxFileBytes) return 'El archivo supera los 25 MiB.'
  const extension = file.name.match(/\.([^.]+)$/)?.[1].toLowerCase()
  if (!extensions.includes(extension)) return 'El formato del archivo no está admitido.'
  return ''
}

export function possiblePoints(attempt, phase, verdict) {
  return initialPoints[verdict] / (attempt === 2 || phase === 'grace' ? 2 : 1)
}

export function submissionPoints(submission) {
  return submission.status === 'evaluated'
    ? possiblePoints(submission.attempt, submission.window, submission.verdict)
    : 0
}

export function totalPoints(submissions) {
  return submissions.reduce((sum, submission) => sum + submissionPoints(submission), 0)
}

export function provisionalPoints(submissions) {
  const total = totalPoints(submissions)
  return submissions.length === 2 ? Math.min(total, twoAttemptCap) : total
}

export function needsRectification(submission) {
  return submission?.status === 'evaluated' &&
    ['incoherent', 'invalid'].includes(submission.verdict)
}

export function uploadEligibility({ required, window, submissions = [], result }) {
  if (!required) return { reason: 'Esta submeta no requiere evidencia.' }
  if (result) return { reason: 'La submeta ya finalizó.' }
  if (submissions.length === 2) return { reason: 'Ya usaste los dos envíos.' }
  if (window.phase === 'pending') return { reason: window.timerText || 'Primero inicia la submeta.' }
  if (window.phase === 'closed') return { reason: window.timerText || 'La ventana de carga terminó.' }
  if (window.elapsed < 80) return { reason: window.evidenceLabel }
  if (!submissions.length) return { attempt: 1 }
  const [first] = submissions
  if (needsRectification(first)) return { attempt: 2 }
  if (first.status === 'pending') return { reason: 'Tu primer envío está en evaluación.' }
  if (first.status === 'error') return { reason: 'Puedes reintentar la evaluación de tu primer envío.' }
  return { reason: 'El dictamen Excelente cierra la submeta.' }
}

export function retryable(submission, result) {
  return submission?.status === 'error' && !result
}
