// Persistencia local compartida con Agenda y el detalle de submetas.
import { isDemo, scopedStorageKey } from '../shared/demo-mode.js'

const prefix = scopedStorageKey('focusstrike:goals:v1:')
const legacySampleNames = new Map([
  [910001, 'Aprender inglés'],
  [910002, 'Aprender cálculo'],
  [910003, 'Leer 2 libros'],
  [910004, 'Caminar a diario'],
])

function visibleGoal(record) {
  return record && (isDemo() || (
    !record.demo &&
    legacySampleNames.get(record.meta.id_meta) !== record.meta.nombre
  ))
}

export const categories = {
  estudio: 'Estudio',
  bienestar: 'Bienestar',
  juegos: 'Juegos',
  habitos_vida: 'Hábitos de vida',
  deporte: 'Deporte',
  lectura: 'Lectura',
  programacion: 'Programación',
  idiomas: 'Idiomas',
  trabajo: 'Trabajo',
  proyecto_personal: 'Proyecto personal',
  otro: 'Otro',
}

export const statuses = {
  pendiente: { label: 'Pendiente', icon: '○' },
  en_curso: { label: 'En curso', icon: '◷' },
  finalizada: { label: 'Finalizada', icon: '✓' },
}

export function localToday() {
  return new Intl.DateTimeFormat('sv-SE').format(new Date())
}

export function clockMinutes(value) {
  const [hour, minute] = value.split(':').map(Number)
  return hour * 60 + minute
}

export function clockTime(minutes) {
  const hour = String(Math.floor(minutes / 60)).padStart(2, '0')
  const minute = String(minutes % 60).padStart(2, '0')
  return `${hour}:${minute}`
}

export function validateGoalDetails(data) {
  const errors = {}
  if (!data.nombre.trim() || Array.from(data.nombre.trim()).length > 150) {
    errors.nombre = 'Escribe un nombre de hasta 150 caracteres.'
  }
  if (!Object.hasOwn(categories, data.categoria))
    errors.categoria = 'Elige una categoría.'
  if (Array.from(data.descripcion).length > 1000) {
    errors.descripcion = 'Usa hasta 1000 caracteres.'
  }
  return errors
}

export function validateGoalData(data) {
  const errors = validateGoalDetails(data)
  const startValid = /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(data.horario_inicio)
  const endValid = /^(?:(?:[01]\d|2[0-3]):[0-5]\d|24:00)$/.test(
    data.horario_fin,
  )
  const hours = Number(data.tiempo_total)

  if (!Number.isSafeInteger(hours) || hours < 1) {
    errors.tiempo_total = 'Escribe un número entero de horas, como mínimo 1.'
  }
  if (!startValid)
    errors.horario_inicio = 'Escribe una hora entre 00:00 y 23:59.'
  if (!endValid) errors.horario_fin = 'Escribe una hora entre 00:00 y 24:00.'
  if (startValid && endValid && data.horario_fin <= data.horario_inicio) {
    errors.horario_fin = 'La hora de fin debe ser posterior al inicio.'
  }
  if (!['manual', 'automatico'].includes(data.modo_inicio)) {
    errors.modo_inicio = 'Elige un modo de inicio.'
  }
  return errors
}

export function validateWorkDate(value, today = localToday()) {
  const date = new Date(`${value}T00:00:00Z`)
  const valid =
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(date.valueOf()) &&
    date.toISOString().slice(0, 10) === value
  if (!valid) return 'Elige una fecha de trabajo.'
  if (value < today) return 'Elige hoy o una fecha posterior.'
  return ''
}

// Recibe los datos del primer paso ya validados.
export function planWorkDates(data, dates, today = localToday()) {
  const workDates = [...new Set(dates)].sort()
  const days = workDates.length
  const hours = Number(data.tiempo_total)
  const start = clockMinutes(data.horario_inicio)
  const dailyCapacity = Math.floor(
    (clockMinutes(data.horario_fin) - start) / 60,
  )
  let error = ''

  if (dailyCapacity < 1) {
    error =
      'El horario diario debe permitir al menos 1 h de trabajo. Vuelve a Datos y amplía el horario.'
  } else if (!days) {
    error = 'Elige al menos una fecha de trabajo.'
  } else {
    const invalidDate = workDates.find((date) => validateWorkDate(date, today))
    if (invalidDate !== undefined) {
      error = `Revisa las fechas seleccionadas. ${validateWorkDate(invalidDate, today)}`
    } else if (hours > 24 * days) {
      error = `El máximo es 24 h por día. Elige al menos ${Math.ceil(hours / 24)} fechas.`
    } else if (days > hours) {
      error = `Hay ${days} fechas para ${hours} h. Quita fechas o aumenta el tiempo total para asignar al menos 1 h por día.`
    } else if (hours > dailyCapacity * days) {
      error = `Las fechas elegidas admiten hasta ${dailyCapacity * days} h en total. Para repartir ${hours} h, elige al menos ${Math.ceil(hours / dailyCapacity)} fechas o vuelve a Datos y amplía el horario o reduce el tiempo total.`
    }
  }

  if (error) return { dailyCapacity, error, slots: [] }

  const base = Math.floor(hours / days)
  const remainder = hours % days
  const slots = workDates.map((date, index) => {
    const duration = base + Number(index < remainder)
    return {
      fecha_programada: date,
      horario_inicio: data.horario_inicio,
      horario_fin: clockTime(start + duration * 60),
      duration,
    }
  })
  return { dailyCapacity, error, slots }
}

export function listGoals() {
  return Object.keys(localStorage)
    .filter((key) => key.startsWith(prefix))
    .map((key) => JSON.parse(localStorage.getItem(key)))
    .filter(visibleGoal)
}

export function getGoal(id) {
  const record = JSON.parse(localStorage.getItem(`${prefix}${id}`))
  return visibleGoal(record) ? record : null
}

export function newGoalId() {
  let id
  do {
    id = crypto.getRandomValues(new Uint32Array(1))[0] & 0x7fffffff
  } while (!id || getGoal(id))
  return id
}

export function saveGoalRecord(id, record) {
  localStorage.setItem(`${prefix}${id}`, JSON.stringify(record))
  return record
}

export function goalDates({ meta, submetas, fechas_desglose }) {
  return [
    ...new Set(
      fechas_desglose ??
        (submetas.length ?
          submetas.map(({ fecha_programada }) => fecha_programada)
        : [meta.fecha_inicio, meta.fecha_fin]),
    ),
  ].sort()
}

export function isBreakdownPending({ meta, submetas }) {
  return meta.dias_destinados > 1 && !submetas.length
}

export function lockedSubgoals({ submetas }) {
  return submetas.filter(
    ({ estado, hora_inicio_real }) =>
      estado === 'en_curso' ||
      estado === 'finalizada' ||
      hora_inicio_real != null,
  )
}

export function planningChanged(record, data, dates) {
  const { meta } = record
  return (
    Number(data.tiempo_total) !== meta.tiempo_total ||
    data.horario_inicio !== meta.horario_inicio.slice(0, 5) ||
    data.horario_fin !== meta.horario_fin.slice(0, 5) ||
    JSON.stringify([...new Set(dates)].sort()) !==
      JSON.stringify(goalDates(record))
  )
}

function details(data) {
  return {
    nombre: data.nombre.trim(),
    categoria: data.categoria,
    descripcion: data.descripcion.trim() || null,
  }
}

function buildPlan(
  id,
  data,
  dates,
  { rows, mode, pending = false, regenerate = false },
) {
  const fieldErrors = validateGoalData(data)
  if (Object.keys(fieldErrors).length) return { fieldErrors }
  const plan = planWorkDates(data, dates)
  if (plan.error) return { error: plan.error }
  const workDates = plan.slots.map(({ fecha_programada }) => fecha_programada)
  const singleDay = workDates.length === 1
  let slots = plan.slots
  if (!singleDay && rows) {
    const manual = validateBreakdown(data, workDates, rows)
    if (manual.error) return { error: manual.error }
    slots = manual.slots
  }

  const usedIds = new Set(
    listGoals().flatMap(({ submetas }) =>
      submetas.map(({ id_submeta }) => id_submeta),
    ),
  )
  let subgoalId = id
  const submetas =
    pending ?
      []
    : slots.map(
        ({
          fecha_programada,
          horario_inicio,
          horario_fin,
          nombre,
          descripcion,
        }) => {
          if (regenerate) {
            do {
              subgoalId =
                crypto.getRandomValues(new Uint32Array(1))[0] & 0x7fffffff
            } while (!subgoalId || usedIds.has(subgoalId))
          } else {
            while (usedIds.has(subgoalId))
              subgoalId = (subgoalId % 0x7fffffff) + 1
          }
          usedIds.add(subgoalId)
          return {
            id_submeta: subgoalId,
            id_meta: id,
            nombre: singleDay ? null : (nombre ?? data.nombre.trim()),
            ...(descripcion ? { descripcion } : {}),
            fecha_programada,
            horario_inicio,
            horario_fin,
            hora_inicio_real: null,
            hora_fin_real: null,
            estado: 'pendiente',
            puntaje_obtenido: null,
          }
        },
      )

  return {
    meta: {
      ...details(data),
      tiempo_total: Number(data.tiempo_total),
      tipo: singleDay ? 'un_dia' : 'multidia',
      dias_destinados: workDates.length,
      fecha_inicio: workDates[0],
      fecha_fin: workDates.at(-1),
      horario_inicio: data.horario_inicio,
      horario_fin: data.horario_fin,
      modo_inicio: data.modo_inicio,
      modo_planificacion: 'fechas_usuario',
      modo_desglose: singleDay ? null : mode,
      requiere_evidencia: Boolean(data.requiere_evidencia),
      estado: 'pendiente',
    },
    submetas,
    ...(pending ? { fechas_desglose: workDates } : {}),
  }
}

export function createGoal(
  id,
  data,
  dates,
  { rows, pending = false, consent = false, recommendation } = {},
) {
  const existing = getGoal(id)
  if (existing) return existing
  if ((pending || data.requiere_evidencia) && !consent) {
    return { error: 'Se requiere aceptar el uso de IA para esta opción.' }
  }

  const workDates = typeof dates === 'string' ? [dates] : dates
  const plan = buildPlan(id, data, workDates, {
    rows,
    mode: pending ? 'ia' : 'manual',
    pending,
  })
  if (plan.error)
    return { fieldErrors: {}, dateError: plan.error, error: plan.error }
  if (!plan.meta) return plan
  plan.meta.id_meta = id
  plan.meta.fecha_creacion = new Date().toISOString()
  if (recommendation) plan.recomendaciones = [recommendation]
  return saveGoalRecord(id, plan)
}

export function updateGoal(
  id,
  data,
  dates,
  { rows, mode = 'manual', consent = false, recommendation, expected } = {},
) {
  const record = getGoal(id)
  if (!record) return { error: 'La meta ya no existe.' }
  const { meta } = record
  const fieldErrors = validateGoalDetails(data)
  if (Object.keys(fieldErrors).length) return { fieldErrors }

  const changedPlan = planningChanged(record, data, dates)
  const regenerate = changedPlan || (isBreakdownPending(record) && rows != null)
  const evidenceChanged =
    Boolean(data.requiere_evidencia) !== Boolean(meta.requiere_evidencia)
  if (
    lockedSubgoals(record).length &&
    (regenerate || evidenceChanged || data.modo_inicio !== meta.modo_inicio)
  ) {
    return {
      error:
        'La planificación está bloqueada porque hay submetas iniciadas o finalizadas.',
      conflict: 'META_CON_SUBMETAS_INICIADAS',
    }
  }
  if (expected && JSON.stringify(record) !== JSON.stringify(expected)) {
    return {
      error:
        'La meta cambió en otra pantalla. Vuelve al detalle y abre la edición de nuevo.',
      conflict: 'META_ACTUALIZADA',
    }
  }
  if (
    ((evidenceChanged && data.requiere_evidencia) ||
      (regenerate && mode === 'ia')) &&
    !consent
  ) {
    return { error: 'Se requiere aceptar el uso de IA para esta opción.' }
  }

  let next = {
    ...record,
    meta: {
      ...meta,
      ...details(data),
      modo_inicio: data.modo_inicio,
      requiere_evidencia: Boolean(data.requiere_evidencia),
    },
  }
  if (regenerate) {
    if (new Set(dates).size > 1 && !rows) {
      return {
        error:
          'Completa el desglose de las submetas para guardar el nuevo plan.',
      }
    }
    const plan = buildPlan(meta.id_meta, data, dates, {
      rows,
      mode,
      regenerate: true,
    })
    if (!plan.meta) return plan
    next = { ...next, meta: { ...meta, ...plan.meta }, submetas: plan.submetas }
    delete next.fechas_desglose
  } else if (data.modo_inicio !== meta.modo_inicio) {
    const errors = validateGoalData(data)
    if (errors.modo_inicio) return { fieldErrors: errors }
  }

  if (recommendation) {
    next.recomendaciones = [...(record.recomendaciones ?? []), recommendation]
  }
  return saveGoalRecord(id, next)
}

export function deleteGoal(id, { confirmar } = {}) {
  if (confirmar !== true)
    return { error: 'Confirma la eliminación de la meta.' }
  if (!getGoal(id)) return { error: 'La meta ya no existe.' }
  localStorage.removeItem(`${prefix}${id}`)
  return { deleted: true }
}

export function validateBreakdown(data, dates, rows) {
  const expectedDates = [...new Set(dates)].sort()
  const rowDates = rows.map((row) => row.fecha_programada).sort()
  if (JSON.stringify(expectedDates) !== JSON.stringify(rowDates)) {
    return {
      error: 'Debe haber exactamente una submeta por cada fecha de trabajo.',
    }
  }

  let assigned = 0
  const rowErrors = rows.map((row) => {
    const errors = {}
    const duration = Number(row.duration)
    const validDuration = Number.isSafeInteger(duration) && duration >= 1
    const validStart = /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(row.horario_inicio)
    const start = validStart ? clockMinutes(row.horario_inicio) : 0
    if (!row.nombre.trim() || Array.from(row.nombre.trim()).length > 150) {
      errors.nombre = 'Escribe un nombre de hasta 150 caracteres.'
    }
    if (
      !validStart ||
      start < clockMinutes(data.horario_inicio) ||
      start >= clockMinutes(data.horario_fin)
    ) {
      errors.horario_inicio = 'El inicio debe estar dentro del horario diario.'
    }
    if (!validDuration) {
      errors.duration = 'Escribe una duración en horas enteras, mínimo 1.'
    } else {
      assigned += duration
      if (
        validStart &&
        start + duration * 60 > clockMinutes(data.horario_fin)
      ) {
        errors.duration = 'La submeta debe terminar dentro del horario diario.'
      }
    }
    return errors
  })
  const difference = Number(data.tiempo_total) - assigned
  const remaining = Math.abs(difference)
  const differenceText =
    difference === 0 ? 'Completo'
    : difference > 0 ? `${remaining === 1 ? 'Falta' : 'Faltan'} ${remaining} h`
    : `${remaining === 1 ? 'Sobra' : 'Sobran'} ${remaining} h`
  const invalidRow = rowErrors.some((errors) => Object.keys(errors).length)
  const error =
    invalidRow ? 'Revisa los campos de las submetas.'
    : difference ?
      `La suma debe ser de ${data.tiempo_total} h. ${differenceText}.`
    : ''
  const slots =
    error ?
      []
    : rows.map((row) => ({
        ...row,
        nombre: row.nombre.trim(),
        horario_fin: clockTime(
          clockMinutes(row.horario_inicio) + Number(row.duration) * 60,
        ),
      }))
  return { assigned, differenceText, rowErrors, error, slots }
}
