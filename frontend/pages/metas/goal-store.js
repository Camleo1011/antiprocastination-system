// Adaptador local de EP-022 a EP-024. Conserva los campos de meta y submeta del esquema.
const prefix = 'focusstrike:goals:v1:'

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

export function validateGoalData(data) {
  const errors = {}
  const startValid = /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(data.horario_inicio)
  const endValid = /^(?:(?:[01]\d|2[0-3]):[0-5]\d|24:00)$/.test(
    data.horario_fin,
  )
  const hours = Number(data.tiempo_total)

  if (!data.nombre.trim() || Array.from(data.nombre.trim()).length > 150) {
    errors.nombre = 'Escribe un nombre de hasta 150 caracteres.'
  }
  if (!Object.hasOwn(categories, data.categoria))
    errors.categoria = 'Elige una categoría.'
  if (Array.from(data.descripcion).length > 1000) {
    errors.descripcion = 'Usa hasta 1000 caracteres.'
  }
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
}

export function getGoal(id) {
  return JSON.parse(localStorage.getItem(`${prefix}${id}`))
}

export function newGoalId() {
  let id
  do {
    id = crypto.getRandomValues(new Uint32Array(1))[0] & 0x7fffffff
  } while (!id || getGoal(id))
  return id
}

export function createGoal(id, data, dates) {
  const existing = getGoal(id)
  if (existing) return existing

  const fieldErrors = validateGoalData(data)
  if (Object.keys(fieldErrors).length) return { fieldErrors }

  const workDates = typeof dates === 'string' ? [dates] : dates
  const { error: dateError, slots } = planWorkDates(data, workDates)
  if (dateError) return { fieldErrors, dateError }
  const singleDay = slots.length === 1

  const meta = {
    id_meta: id,
    nombre: data.nombre.trim(),
    categoria: data.categoria,
    descripcion: data.descripcion.trim() || null,
    tiempo_total: Number(data.tiempo_total),
    tipo: singleDay ? 'un_dia' : 'multidia',
    dias_destinados: slots.length,
    fecha_inicio: slots[0].fecha_programada,
    fecha_fin: slots.at(-1).fecha_programada,
    horario_inicio: data.horario_inicio,
    horario_fin: data.horario_fin,
    modo_inicio: data.modo_inicio,
    modo_planificacion: 'fechas_usuario',
    modo_desglose: singleDay ? null : 'manual',
    requiere_evidencia: false,
    estado: 'pendiente',
    fecha_creacion: new Date().toISOString(),
  }

  const usedIds = new Set(
    listGoals().flatMap(({ submetas }) =>
      submetas.map(({ id_submeta }) => id_submeta),
    ),
  )
  let subgoalId = id
  const submetas = slots.map(
    ({ fecha_programada, horario_inicio, horario_fin }) => {
      while (usedIds.has(subgoalId)) {
        subgoalId = (subgoalId % 0x7fffffff) + 1
      }
      usedIds.add(subgoalId)
      return {
        id_submeta: subgoalId,
        id_meta: id,
        nombre: singleDay ? null : meta.nombre,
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

  const saved = { meta, submetas }
  localStorage.setItem(`${prefix}${id}`, JSON.stringify(saved))
  return saved
}
