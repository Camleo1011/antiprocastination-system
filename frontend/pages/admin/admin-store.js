const LEVEL_KEY = 'focusstrike:admin:level:v1'
const ACCOUNTS_KEY = 'focusstrike:admin:accounts:v1'
const METRICS_KEY = 'focusstrike:admin:metrics:v1'
const LLM_METRICS_KEY = 'focusstrike:admin:llm-metrics:v1'
const PERSISTENT_ERRORS_KEY = 'focusstrike:admin:persistent-errors:v1'

export const levels = {
  soporte: { label: 'Soporte' },
  moderador: { label: 'Moderador' },
  super: { label: 'Super' },
}

export const levelOrder = ['soporte', 'moderador', 'super']

export const CURRENT_ADMIN_ID = 20

export const adminRoutes = {
  accountDetail: 'accounts/detail/',
  accountCreate: 'accounts/new/',
  accountEdit: 'accounts/edit/',
  evidences: 'evidence-list/',
  persistentErrors: 'persistent-errors/',
  llmMetrics: 'metrics/llm/',
}

export function getAdminLevel() {
  const value = localStorage.getItem(LEVEL_KEY)
  return Object.hasOwn(levels, value) ? value : 'moderador'
}

export function setAdminLevel(level) {
  if (Object.hasOwn(levels, level)) localStorage.setItem(LEVEL_KEY, level)
}

function seedAccounts() {
  const stored = localStorage.getItem(ACCOUNTS_KEY)
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch {
      localStorage.removeItem(ACCOUNTS_KEY)
    }
  }

  const temporalUntil = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString()
  const accounts = [
    {
      id: 1,
      nombre: 'Ana Gómez',
      correo: 'ana.gomez@correo.com',
      rol: 'cliente',
      nivel: null,
      estado: 'activa',
      bloqueo_temporal_hasta: null,
      puntaje: 1240,
      fecha_registro: '2025-01-12',
      tiene_datos: true,
    },
    {
      id: 2,
      nombre: 'Luis Prada',
      correo: 'luis.prada@correo.com',
      rol: 'cliente',
      nivel: null,
      estado: 'bloqueada',
      bloqueo_temporal_hasta: null,
      puntaje: 310,
      fecha_registro: '2025-02-03',
      tiene_datos: true,
    },
    {
      id: 3,
      nombre: 'Marta Ríos',
      correo: 'marta.rios@correo.com',
      rol: 'cliente',
      nivel: null,
      estado: 'temporal',
      bloqueo_temporal_hasta: temporalUntil,
      puntaje: 95,
      fecha_registro: '2025-02-18',
      tiene_datos: true,
    },
    {
      id: 4,
      nombre: 'Tomás Beltrán',
      correo: 'tomas.beltran@correo.com',
      rol: 'cliente',
      nivel: null,
      estado: 'activa',
      bloqueo_temporal_hasta: null,
      puntaje: 1180,
      fecha_registro: '2025-03-01',
      tiene_datos: true,
    },
    {
      id: 5,
      nombre: 'Pedro Ruiz',
      correo: 'pedro.ruiz@correo.com',
      rol: 'cliente',
      nivel: null,
      estado: 'bloqueada',
      bloqueo_temporal_hasta: null,
      puntaje: 860,
      fecha_registro: '2025-03-11',
      tiene_datos: true,
    },
    {
      id: 6,
      nombre: 'Camila Torres',
      correo: 'camila.torres@correo.com',
      rol: 'cliente',
      nivel: null,
      estado: 'activa',
      bloqueo_temporal_hasta: null,
      puntaje: 990,
      fecha_registro: '2025-03-22',
      tiene_datos: true,
    },
    {
      id: 7,
      nombre: 'Diego Salazar',
      correo: 'diego.salazar@correo.com',
      rol: 'cliente',
      nivel: null,
      estado: 'activa',
      bloqueo_temporal_hasta: null,
      puntaje: 720,
      fecha_registro: '2025-04-02',
      tiene_datos: true,
    },
    {
      id: 8,
      nombre: 'Valentina Cruz',
      correo: 'valentina.cruz@correo.com',
      rol: 'cliente',
      nivel: null,
      estado: 'activa',
      bloqueo_temporal_hasta: null,
      puntaje: 1340,
      fecha_registro: '2025-04-14',
      tiene_datos: true,
    },
    {
      id: 9,
      nombre: 'Andrés Molina',
      correo: 'andres.molina@correo.com',
      rol: 'cliente',
      nivel: null,
      estado: 'activa',
      bloqueo_temporal_hasta: null,
      puntaje: 640,
      fecha_registro: '2025-04-25',
      tiene_datos: true,
    },
    {
      id: 10,
      nombre: 'Laura Peña',
      correo: 'laura.pena@correo.com',
      rol: 'cliente',
      nivel: null,
      estado: 'activa',
      bloqueo_temporal_hasta: null,
      puntaje: 1180,
      fecha_registro: '2025-05-06',
      tiene_datos: true,
    },
    {
      id: 11,
      nombre: 'Juan Rojas',
      correo: 'juan.rojas@correo.com',
      rol: 'cliente',
      nivel: null,
      estado: 'activa',
      bloqueo_temporal_hasta: null,
      puntaje: 410,
      fecha_registro: '2025-05-19',
      tiene_datos: true,
    },
    {
      id: 12,
      nombre: 'Sara Cárdenas',
      correo: 'sara.cardenas@correo.com',
      rol: 'cliente',
      nivel: null,
      estado: 'activa',
      bloqueo_temporal_hasta: null,
      puntaje: 0,
      fecha_registro: '2025-06-01',
      tiene_datos: false,
    },
    {
      id: 13,
      nombre: 'Felipe Vargas',
      correo: 'felipe.vargas@correo.com',
      rol: 'cliente',
      nivel: null,
      estado: 'activa',
      bloqueo_temporal_hasta: null,
      puntaje: 520,
      fecha_registro: '2025-06-12',
      tiene_datos: true,
    },
    {
      id: 14,
      nombre: 'Natalia Herrera',
      correo: 'natalia.herrera@correo.com',
      rol: 'cliente',
      nivel: null,
      estado: 'activa',
      bloqueo_temporal_hasta: null,
      puntaje: 860,
      fecha_registro: '2025-06-24',
      tiene_datos: true,
    },
    {
      id: 15,
      nombre: 'Óscar León',
      correo: 'oscar.leon@correo.com',
      rol: 'cliente',
      nivel: null,
      estado: 'activa',
      bloqueo_temporal_hasta: null,
      puntaje: 150,
      fecha_registro: '2025-07-05',
      tiene_datos: true,
    },
    {
      id: 16,
      nombre: 'Paula Mendoza',
      correo: 'paula.mendoza@correo.com',
      rol: 'cliente',
      nivel: null,
      estado: 'activa',
      bloqueo_temporal_hasta: null,
      puntaje: 1080,
      fecha_registro: '2025-07-17',
      tiene_datos: true,
    },
    {
      id: 17,
      nombre: 'Julián Ortiz',
      correo: 'julian.ortiz@correo.com',
      rol: 'cliente',
      nivel: null,
      estado: 'activa',
      bloqueo_temporal_hasta: null,
      puntaje: 760,
      fecha_registro: '2025-08-01',
      tiene_datos: true,
    },
    {
      id: 18,
      nombre: 'Sofía Vega',
      correo: 'sofia.vega@correo.com',
      rol: 'administrador',
      nivel: 'soporte',
      estado: 'activa',
      bloqueo_temporal_hasta: null,
      puntaje: null,
      fecha_registro: '2025-01-05',
      tiene_datos: false,
    },
    {
      id: 19,
      nombre: 'Diana López',
      correo: 'diana.lopez@correo.com',
      rol: 'administrador',
      nivel: 'moderador',
      estado: 'activa',
      bloqueo_temporal_hasta: null,
      puntaje: null,
      fecha_registro: '2025-01-08',
      tiene_datos: false,
    },
    {
      id: 20,
      nombre: 'Mario Cano',
      correo: 'mario.cano@correo.com',
      rol: 'administrador',
      nivel: 'super',
      estado: 'activa',
      bloqueo_temporal_hasta: null,
      puntaje: null,
      fecha_registro: '2025-01-03',
      tiene_datos: false,
    },
  ]

  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
  return accounts
}

function normalizeAccount(account) {
  const normalized = {
    ...account,
    zona_horaria: account.zona_horaria ?? 'America/Bogota',
  }
  if (
    account.estado === 'temporal' &&
    account.bloqueo_temporal_hasta &&
    new Date(account.bloqueo_temporal_hasta) <= new Date()
  ) {
    return {
      ...normalized,
      estado: 'activa',
      bloqueo_temporal_hasta: null,
    }
  }
  return normalized
}

export function listAccounts() {
  return seedAccounts().map(normalizeAccount)
}

export function getAccount(id) {
  return listAccounts().find((account) => String(account.id) === String(id))
}

function seedMetrics() {
  const stored = localStorage.getItem(METRICS_KEY)
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch {
      localStorage.removeItem(METRICS_KEY)
    }
  }

  const metrics = {
    usuarios: 128,
    metas: 412,
    evidencias: 905,
    errores_persistentes: 2,
  }
  localStorage.setItem(METRICS_KEY, JSON.stringify(metrics))
  return metrics
}

export function getAppMetrics() {
  return seedMetrics()
}

export function getPersistentErrorCount() {
  return listPersistentErrors().length
}

export function getAdminRanking() {
  const clients = listAccounts().filter((account) => account.rol === 'cliente')
  const sorted = [...clients].sort((a, b) => {
    const byScore = (b.puntaje ?? 0) - (a.puntaje ?? 0)
    return byScore || a.nombre.localeCompare(b.nombre, 'es')
  })

  let previousScore = null
  let previousPosition = 0

  return sorted.map((account, index) => {
    const score = account.puntaje ?? 0
    const position = score === previousScore ? previousPosition : index + 1
    previousScore = score
    previousPosition = position
    return { ...account, posicion: position }
  })
}

export function canViewEvidences(level) {
  return Object.hasOwn(levels, level)
}

export function canViewMetrics(level) {
  return level !== 'soporte'
}

export function canViewPersistentErrors(level) {
  return level !== 'soporte'
}

export function canViewLlm(level) {
  return level === 'super'
}

export function canCreateAccount(level) {
  return level !== 'soporte'
}

export function canManageAccount(level, account) {
  if (level === 'soporte') return false
  if (level === 'super') return true
  return account.rol === 'cliente'
}

export function isLastSuper(account) {
  if (
    account.rol !== 'administrador' ||
    account.nivel !== 'super' ||
    account.estado === 'bloqueada'
  ) {
    return false
  }
  const activeSupers = listAccounts().filter(
    (item) =>
      item.rol === 'administrador' &&
      item.nivel === 'super' &&
      item.estado !== 'bloqueada',
  )
  return (
    activeSupers.length === 1 &&
    String(activeSupers[0].id) === String(account.id)
  )
}

export function isCurrentAdmin(account) {
  return String(account.id) === String(CURRENT_ADMIN_ID)
}

export function setAccountState(id, estado) {
  if (!['activa', 'bloqueada'].includes(estado)) {
    return { code: 'VALIDACION_FALLIDA' }
  }
  const accounts = seedAccounts()
  const index = accounts.findIndex(
    (account) => String(account.id) === String(id),
  )
  if (index === -1) return { code: 'RECURSO_NO_ENCONTRADO' }

  const account = accounts[index]
  if (estado === 'bloqueada') {
    if (isCurrentAdmin(account)) return { code: 'AUTO_BLOQUEO' }
    if (isLastSuper(account)) return { code: 'ULTIMO_SUPER' }
  }

  const updated = {
    ...account,
    estado,
    bloqueo_temporal_hasta: null,
  }
  accounts[index] = updated
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
  return { account: updated }
}

export function deleteAccount(id) {
  const accounts = seedAccounts()
  const index = accounts.findIndex(
    (account) => String(account.id) === String(id),
  )
  if (index === -1) return { code: 'RECURSO_NO_ENCONTRADO' }

  const account = accounts[index]
  if (isCurrentAdmin(account)) return { code: 'AUTOELIMINACION' }
  if (isLastSuper(account)) return { code: 'ULTIMO_SUPER' }

  accounts.splice(index, 1)
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
  return { account }
}

export function changeAccountLevel(id, nivel) {
  const accounts = seedAccounts()
  const index = accounts.findIndex(
    (account) => String(account.id) === String(id),
  )
  if (index === -1) return { code: 'RECURSO_NO_ENCONTRADO' }

  const account = accounts[index]
  if (account.rol !== 'administrador') {
    return { code: 'RECURSO_NO_ENCONTRADO' }
  }
  if (!Object.hasOwn(levels, nivel)) {
    return {
      code: 'VALIDACION_FALLIDA',
      fieldErrors: { nivel: 'Elige un nivel de acceso.' },
    }
  }
  if (isCurrentAdmin(account)) return { code: 'AUTO_MODIFICACION' }
  if (isLastSuper(account) && nivel !== 'super') {
    return { code: 'ULTIMO_SUPER' }
  }

  const updated = { ...account, nivel }
  accounts[index] = updated
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
  return { account: updated }
}

export function changeAccountRole(id, rol, nivel) {
  if (!['cliente', 'administrador'].includes(rol)) {
    return {
      code: 'VALIDACION_FALLIDA',
      fieldErrors: { rol: 'Elige un rol.' },
    }
  }
  const accounts = seedAccounts()
  const index = accounts.findIndex(
    (account) => String(account.id) === String(id),
  )
  if (index === -1) return { code: 'RECURSO_NO_ENCONTRADO' }

  const account = accounts[index]
  if (account.tiene_datos) return { code: 'CUENTA_CON_DATOS' }
  if (isCurrentAdmin(account)) return { code: 'AUTO_MODIFICACION' }
  if (rol === 'administrador' && !Object.hasOwn(levels, nivel)) {
    return {
      code: 'VALIDACION_FALLIDA',
      fieldErrors: { nivel: 'Elige un nivel de acceso.' },
    }
  }
  if (isLastSuper(account) && (rol !== 'administrador' || nivel !== 'super')) {
    return { code: 'ULTIMO_SUPER' }
  }

  const updated = {
    ...account,
    rol,
    nivel: rol === 'administrador' ? nivel : null,
    puntaje: rol === 'cliente' ? 0 : null,
    zona_horaria: account.zona_horaria ?? 'America/Bogota',
    tiene_datos: false,
  }
  accounts[index] = updated
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
  return { account: updated }
}

export function createAccount(data, actorLevel = 'super') {
  const accounts = seedAccounts()
  const fieldErrors = {}
  const nombre = String(data.nombre ?? '').trim()
  const correo = String(data.correo ?? '')
    .trim()
    .toLowerCase()
  const contrasena = String(data.contrasena ?? '')
  const rol = data.rol
  const nivel = rol === 'administrador' ? data.nivel : null
  let duplicateEmail = false

  if (!nombre || Array.from(nombre).length > 150) {
    fieldErrors.nombre = 'Escribe un nombre de hasta 150 caracteres.'
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    fieldErrors.correo = 'Escribe un correo como nombre@dominio.com.'
  } else {
    duplicateEmail = accounts.some(
      (account) => account.correo.toLowerCase() === correo,
    )
    if (duplicateEmail) {
      fieldErrors.correo = 'Ese correo ya está registrado.'
    }
  }

  if (
    contrasena.length < 8 ||
    !/[A-Za-z]/.test(contrasena) ||
    !/\d/.test(contrasena)
  ) {
    fieldErrors.contrasena =
      'Usa al menos 8 caracteres, con una letra y un número.'
  }

  if (rol !== 'cliente' && rol !== 'administrador') {
    fieldErrors.rol = 'Elige un rol.'
  } else if (rol === 'administrador') {
    if (actorLevel !== 'super') {
      fieldErrors.rol = 'Solo un super puede crear administradores.'
    }
    if (!Object.hasOwn(levels, data.nivel)) {
      fieldErrors.nivel = 'Elige un nivel de acceso.'
    }
  }

  if (Object.keys(fieldErrors).length) {
    return {
      fieldErrors,
      code: duplicateEmail ? 'CORREO_DUPLICADO' : 'VALIDACION_FALLIDA',
    }
  }

  const id =
    Math.max(0, ...accounts.map((account) => Number(account.id) || 0)) + 1
  const account = {
    id,
    nombre,
    correo,
    rol,
    nivel,
    estado: 'activa',
    bloqueo_temporal_hasta: null,
    puntaje: null,
    zona_horaria: 'America/Bogota',
    fecha_registro: new Date().toISOString().slice(0, 10),
    tiene_datos: false,
  }

  accounts.push(account)
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
  return { account }
}

export function updateAccount(id, data) {
  const accounts = seedAccounts()
  const index = accounts.findIndex(
    (account) => String(account.id) === String(id),
  )
  if (index === -1) return { code: 'RECURSO_NO_ENCONTRADO' }

  const current = accounts[index]
  const fieldErrors = {}
  const nombre = String(data.nombre ?? '').trim()
  const correo = String(data.correo ?? '')
    .trim()
    .toLowerCase()
  let duplicateEmail = false

  if (!nombre || Array.from(nombre).length > 150) {
    fieldErrors.nombre = 'Escribe un nombre de hasta 150 caracteres.'
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    fieldErrors.correo = 'Escribe un correo como nombre@dominio.com.'
  } else {
    duplicateEmail = accounts.some(
      (account) =>
        String(account.id) !== String(id) &&
        account.correo.toLowerCase() === correo,
    )
    if (duplicateEmail) {
      fieldErrors.correo = 'Ese correo ya está registrado.'
    }
  }

  if (Object.keys(fieldErrors).length) {
    return {
      fieldErrors,
      code: duplicateEmail ? 'CORREO_DUPLICADO' : 'VALIDACION_FALLIDA',
    }
  }

  const account = { ...current, nombre, correo }
  accounts[index] = account
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
  return { account }
}

function seedLlmMetrics() {
  const stored = localStorage.getItem(LLM_METRICS_KEY)
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch {
      localStorage.removeItem(LLM_METRICS_KEY)
    }
  }

  const day = (offset) => {
    const date = new Date()
    date.setDate(date.getDate() - offset)
    return date.toISOString().slice(0, 10)
  }

  const rows = [
    {
      operacion: 'desglose',
      fecha: day(2),
      llamadas: 120,
      tokens: 310000,
      costo: 4.2,
      latencia: 38000,
    },
    {
      operacion: 'fechas',
      fecha: day(3),
      llamadas: 45,
      tokens: 40000,
      costo: 0.6,
      latencia: 6000,
    },
    {
      operacion: 'recomendacion',
      fecha: day(5),
      llamadas: 60,
      tokens: 52000,
      costo: 0.75,
      latencia: 8000,
    },
    {
      operacion: 'evaluacion',
      fecha: day(7),
      llamadas: 1020,
      tokens: 1900000,
      costo: 28.1,
      latencia: 22000,
    },
  ]

  localStorage.setItem(LLM_METRICS_KEY, JSON.stringify(rows))
  return rows
}

export function getLlmMetrics(desde) {
  const from =
    desde ??
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  const rows = seedLlmMetrics().filter((row) => row.fecha >= from)
  const grouped = new Map()

  for (const row of rows) {
    const current = grouped.get(row.operacion) ?? {
      llamadas: 0,
      tokens: 0,
      costo: 0,
      latenciaTotal: 0,
      registros: 0,
    }
    current.llamadas += row.llamadas
    current.tokens += row.tokens
    current.costo += row.costo
    current.latenciaTotal += row.latencia
    current.registros += 1
    grouped.set(row.operacion, current)
  }

  const operations = [
    { key: 'desglose', label: 'Desglose' },
    { key: 'fechas', label: 'Sugerencia de fechas' },
    { key: 'recomendacion', label: 'Recomendación' },
    { key: 'evaluacion', label: 'Evaluación' },
  ]

  const resultRows = operations
    .filter((operation) => grouped.has(operation.key))
    .map((operation) => {
      const data = grouped.get(operation.key)
      return {
        operacion: operation.label,
        llamadas: data.llamadas,
        tokens: data.tokens,
        costo: data.costo,
        latencia: data.latenciaTotal / data.registros,
      }
    })

  return {
    rows: resultRows,
    totals: resultRows.reduce(
      (totals, row) => {
        totals.llamadas += row.llamadas
        totals.tokens += row.tokens
        totals.costo += row.costo
        return totals
      },
      { llamadas: 0, tokens: 0, costo: 0 },
    ),
  }
}

function seedPersistentErrors() {
  const stored = localStorage.getItem(PERSISTENT_ERRORS_KEY)
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch {
      localStorage.removeItem(PERSISTENT_ERRORS_KEY)
    }
  }

  const hoursAgo = (hours) =>
    new Date(Date.now() - hours * 60 * 60 * 1000).toISOString()
  const dayAgo = (days) => {
    const date = new Date()
    date.setDate(date.getDate() - days)
    return date.toISOString().slice(0, 10)
  }

  const records = [
    {
      id: 1,
      accountId: 3,
      usuario: 'Marta Ríos',
      correo: 'marta.rios@correo.com',
      meta: 'Leer 2 libros',
      submeta: 'Leer capítulo 2',
      fecha_programada: dayAgo(2),
      horario_inicio: '14:00',
      horario_fin: '15:00',
      error_desde: hoursAgo(91),
      puntaje_provisional: 50,
      evidencias: [
        {
          envio: 1,
          archivo: 'capitulo2.pdf',
          dictamen: 'Incoherente',
          puntos: 50,
          estado: 'Evaluada',
        },
        {
          envio: 2,
          archivo: 'capitulo2-v2.pdf',
          dictamen: null,
          puntos: null,
          estado: 'Error persistente',
        },
      ],
    },
    {
      id: 2,
      accountId: 2,
      usuario: 'Luis Prada',
      correo: 'luis.prada@correo.com',
      meta: 'Aprender cálculo',
      submeta: 'Resolver guía 2',
      fecha_programada: dayAgo(1),
      horario_inicio: '16:00',
      horario_fin: '18:00',
      error_desde: hoursAgo(66),
      puntaje_provisional: 50,
      evidencias: [
        {
          envio: 1,
          archivo: 'guia2.docx',
          dictamen: 'Incoherente',
          puntos: 50,
          estado: 'Evaluada',
        },
        {
          envio: 2,
          archivo: 'guia2-v2.pdf',
          dictamen: null,
          puntos: null,
          estado: 'Error persistente',
        },
      ],
    },
  ]

  localStorage.setItem(PERSISTENT_ERRORS_KEY, JSON.stringify(records))
  return records
}

export function listPersistentErrors() {
  return seedPersistentErrors()
    .map((record) => ({
      ...record,
      horas: Math.max(
        0,
        Math.floor(
          (Date.now() - new Date(record.error_desde).getTime()) /
            (60 * 60 * 1000),
        ),
      ),
    }))
    .filter((record) => record.horas >= 48)
    .sort(
      (first, second) =>
        new Date(first.error_desde) - new Date(second.error_desde),
    )
}

export function getPersistentError(id) {
  return listPersistentErrors().find(
    (record) => String(record.id) === String(id),
  )
}

export function closePersistentError(id, confirmar = false) {
  if (!confirmar) return { code: 'CONFIRMACION_REQUERIDA' }

  const records = seedPersistentErrors()
  const index = records.findIndex((record) => String(record.id) === String(id))
  if (index === -1) return { code: 'CIERRE_ADMIN_NO_PROCEDE' }

  const record = records[index]
  records.splice(index, 1)
  localStorage.setItem(PERSISTENT_ERRORS_KEY, JSON.stringify(records))

  const accounts = seedAccounts()
  const account = accounts.find(
    (item) => String(item.id) === String(record.accountId),
  )
  if (account) {
    account.puntaje = (account.puntaje ?? 0) + (record.puntaje_provisional ?? 0)
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
  }

  return { record }
}
