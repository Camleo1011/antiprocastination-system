import { listGoals } from '../metas/goal-store.js'

export const previewDay = '2026-11-02'
export const dateLabel = new Intl.DateTimeFormat('es-CO', {
  dateStyle: 'short',
  timeZone: 'UTC',
})

const previewRecords = [
  ['2026-11-02', 2, 1, 'Estudiar capítulo 3 y Repasar vocabulario'],
  ['2026-11-01', 2, 2, 'Derivadas y Repasar vocabulario'],
  ['2026-10-31', 1, 2, 'Continuidad'],
  ['2026-10-30', 1, 1, 'Límites'],
  ['2026-10-29', 0, 1, 'Solo envió evidencia'],
  ['2026-10-20', 1, 0, 'Primera submeta'],
  ['2026-10-07', 1, 0, 'Repasar vocabulario'],
  ['2026-09-28', 1, 0, 'Leer capítulo 2'],
  ['2026-08-12', 1, 0, 'Estudiar'],
  ['2026-07-11', 1, 0, 'Caminar'],
]

export function localDay(date = new Date()) {
  return new Intl.DateTimeFormat('sv-SE').format(date)
}

export function activityRecords(preview) {
  if (preview) {
    return new Map(
      previewRecords.map(([day, starts, evidence, note]) => [
        day,
        { starts, evidence, note },
      ]),
    )
  }

  const records = new Map()
  for (const { meta, submetas = [] } of listGoals()) {
    if (meta.modo_inicio !== 'manual') continue
    for (const task of submetas) {
      if (!task.hora_inicio_real) continue
      const date = new Date(task.hora_inicio_real)
      if (!Number.isFinite(date.getTime())) continue
      const day = localDay(date)
      const record = records.get(day) ?? {
        starts: 0,
        evidence: 0,
        note: '',
        first: date,
      }
      record.starts += 1
      record.first = date < record.first ? date : record.first
      records.set(day, record)
    }
  }
  return records
}
