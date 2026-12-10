import {
  clockMinutes,
  listGoals,
  saveGoalRecord,
} from '../metas/goal-store.js'
import { provisionalPoints, uploadEligibility } from './evidence-model.js'

function readSubgoal(id) {
  for (const record of listGoals()) {
    const task = record.submetas.find(({ id_submeta }) => String(id_submeta) === id)
    if (task) return { record, task }
  }
  throw Object.assign(new Error('Submeta no disponible'), { status: 404 })
}

function snapshot(task) {
  const submissions = task.evidencias_demo ?? []
  return {
    consent: true,
    submissions,
    result:
      submissions.length && task.estado === 'finalizada' ?
        { score: provisionalPoints(submissions) }
      : null,
  }
}

export const demoEvidenceAdapter = {
  read(id) {
    return snapshot(readSubgoal(id).task)
  },
  submit(id, file, attempt) {
    const { record, task } = readSubgoal(id)
    const current = snapshot(task)
    const submittedAt = new Date()
    const minutes = clockMinutes(task.horario_fin) - clockMinutes(task.horario_inicio)
    const elapsed = (submittedAt - Date.parse(task.hora_inicio_real)) / (minutes * 600)
    if (!Number.isFinite(elapsed))
      throw Object.assign(new Error('El horario de la submeta no es válido'), { status: 409 })
    const phase =
      elapsed >= 110 ? 'closed'
      : elapsed >= 100 ? 'grace'
      : 'initial'
    const allowed = uploadEligibility({
      required: record.meta.requiere_evidencia,
      window: { phase: task.estado === 'en_curso' ? phase : 'pending', elapsed },
      ...current,
    })
    if (allowed.attempt !== attempt)
      throw Object.assign(new Error('La ventana de envío cambió'), { status: 409 })

    task.evidencias_demo = [...current.submissions, {
      id: crypto.randomUUID(),
      attempt,
      fileName: file.name,
      receivedAt: submittedAt.toISOString(),
      window: phase,
      status: 'evaluated',
      verdict: 'excellent',
      justification: 'Evaluación simulada de la demo.',
    }]
    task.estado = 'finalizada'
    task.hora_fin_real = submittedAt.toISOString()
    task.puntaje_obtenido = provisionalPoints(task.evidencias_demo)
    if (record.submetas.every(({ estado }) => estado === 'finalizada'))
      record.meta.estado = 'finalizada'
    saveGoalRecord(record.meta.id_meta, record)
    return snapshot(task)
  },
  retry(id) {
    return snapshot(readSubgoal(id).task)
  },
}
