import { listGoals } from '../metas/goal-store.js'

export const previewAccountCreatedOn = '2025-01-12'
export const dateLabel = new Intl.DateTimeFormat('es-CO', {
  dateStyle: 'short',
  timeZone: 'UTC',
})

const previewRecords = [
  ['2026-11-02', 2, 1],
  ['2026-11-01', 2, 2],
  ['2026-10-31', 1, 2],
  ['2026-10-30', 1, 1],
  ['2026-10-29', 0, 1],
  ['2026-10-20', 1, 0],
  ['2026-10-07', 1, 0],
  ['2026-09-28', 1, 0],
  ['2026-08-12', 1, 0],
  ['2026-07-11', 1, 0],
  ['2025-10-08', 1, 1],
  ['2025-08-15', 1, 0],
]

export function localDay(date = new Date()) {
  return new Intl.DateTimeFormat('sv-SE').format(date)
}

export function activityRecords(preview) {
  const records = new Map(
    preview ? previewRecords.map(([day, starts, evidence]) => [
      day,
      { starts, evidence },
    ]) : [],
  )
  function addActivity(dateValue, kind) {
    const date = new Date(dateValue)
    if (!Number.isFinite(date.getTime())) return
    const day = localDay(date)
    const record = records.get(day) ?? { starts: 0, evidence: 0 }
    record[kind] += 1
    if (!record.first || date < record.first) record.first = date
    records.set(day, record)
  }

  for (const { meta, submetas = [] } of listGoals()) {
    for (const task of submetas) {
      if (meta.modo_inicio === 'manual' && task.hora_inicio_real)
        addActivity(task.hora_inicio_real, 'starts')
      if (preview) {
        for (const submission of task.evidencias_demo ?? [])
          addActivity(submission.receivedAt, 'evidence')
      }
    }
  }
  return records
}
