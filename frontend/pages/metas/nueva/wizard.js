import { isDemo, scopedStorageKey } from '../../shared/demo-mode.js'
import { mountClientHeader } from '../../shared/client-header.js'
import {
  showConflict,
  planConflict,
} from '../../../components/conflict/conflict.js'
import {
  categories,
  clockMinutes,
  createGoal,
  getGoal,
  goalDates,
  isBreakdownPending,
  lockedSubgoals,
  planningChanged,
  updateGoal,
  validateBreakdown,
  validateGoalDetails,
  localToday,
  newGoalId,
  planWorkDates,
  validateGoalData,
  validateWorkDate,
} from '../goal-store.js'
import {
  element,
  detailRow,
  formatDate,
  option,
  schedule,
  subgoalSchedule,
} from '../goals-ui.js'
import { goalAi } from '../goal-ai.js'
import { mountManualBreakdown } from './manual-breakdown.js'

mountClientHeader({ root: '../../', current: 'metas' })
const demo = isDemo()

const draftKey = scopedStorageKey('focusstrike:goal-draft:v1')
const params = new URLSearchParams(location.search)
const editId = params.get('id')
const query = (selector) => document.querySelector(selector)
if (demo) {
  query('#ai-source').textContent = 'Simulación local de la demo'
  query('#ai-description').textContent =
    'La demo reparte el tiempo entre las fechas de trabajo sin usar un servicio externo.'
  query('#evidence-field').hidden = false
  query('#evidence-help').textContent =
    'Los envíos y su evaluación se simulan en este navegador.'
}
const sections = [...document.querySelectorAll('.goals-main > section')]
const progressList = query('.wizard-progress')
const pageTitle = query('#wizard-title')
const evidence = query('#requiere_evidencia')
const editError = query('#edit-error')
const unavailableConsent =
  'Para usar esta función se requiere aceptar el aviso de IA.'
let record
let locked = false
let pending = false
let startupError = ''
if (editId !== null) {
  try {
    record = /^[1-9]\d*$/.test(editId) ? getGoal(editId) : null
    if (record) {
      locked = lockedSubgoals(record).length > 0
      pending = isBreakdownPending(record)
    } else startupError = 'La meta no existe.'
  } catch {
    startupError = 'No se pudo cargar la meta del almacenamiento del navegador.'
  }
}
const detailUrl = record ? `../?id=${editId}` : '../'
const dataForm = document.querySelector('#goal-data')
const dateForm = document.querySelector('#goal-date')
const summaryForm = document.querySelector('#goal-summary')
const endField = dataForm.elements.horario_fin
const endOfDay = document.querySelector('#end-of-day')
const dateField = dateForm.elements.fecha
const selectedDates = document.querySelector('#selected-dates')
const noSelectedDates = document.querySelector('#no-selected-dates')
const daysSelected = document.querySelector('#days-selected')
const dailyHours = document.querySelector('#daily-hours')
const dailyCapacity = document.querySelector('#daily-capacity')
const datePlanError = document.querySelector('#date-plan-error')
const calendar = dateForm.querySelector('tbody')
const monthHeading = document.querySelector('#calendar-month')
const previousMonth = document.querySelector('#previous-month')
const nextMonth = document.querySelector('#next-month')
const progress = [...document.querySelectorAll('[data-step]')]
const fullDate = new Intl.DateTimeFormat('es', {
  dateStyle: 'full',
  timeZone: 'UTC',
})
const monthLabel = new Intl.DateTimeFormat('es', {
  year: 'numeric',
  month: 'long',
  timeZone: 'UTC',
})
const saveError = document.querySelector('#save-error')
const saveButton = summaryForm.querySelector('[type="submit"]')
const dataErrorSummary = document.querySelector('#data-error-summary')
const dataErrorSummaryText = document.querySelector('#data-error-summary-text')
const dataErrorSummaryList = document.querySelector('#data-error-summary-list')

const fieldLabels = {
  nombre: 'Nombre de la meta',
  categoria: 'Categoría',
  descripcion: 'Descripción',
  tiempo_total: 'Tiempo total',
  horario_inicio: 'Hora de inicio',
  horario_fin: 'Hora de fin',
  modo_inicio: 'Modo de inicio',
}

const draft =
  record ?
    {
      data: {
        ...record.meta,
        descripcion: record.meta.descripcion ?? '',
        horario_inicio: record.meta.horario_inicio.slice(0, 5),
        horario_fin: record.meta.horario_fin.slice(0, 5),
      },
      dates: goalDates(record),
      rows: record.submetas.map((submeta) => ({
        fecha_programada: submeta.fecha_programada,
        nombre: submeta.nombre ?? record.meta.nombre,
        horario_inicio: submeta.horario_inicio.slice(0, 5),
        duration:
          (clockMinutes(submeta.horario_fin) -
            clockMinutes(submeta.horario_inicio)) /
          60,
      })),
    }
  : loadDraft()
const dates = new Set(draft.dates ?? (draft.date ? [draft.date] : []))
let month
let step
let recommendationRequest
let aiRun
let aiMessage = ''
let aiFinished = false

const renderManual = mountManualBreakdown(query('#manual-breakdown'), {
  onInput(rows) {
    draft.rows = rows
    delete draft.rowsPlan
    delete draft.generated
    persistDraft()
  },
  onContinue(rows) {
    draft.rows = rows
    draft.rowsPlan = planKey(dataValues())
    delete draft.generated
    persistDraft()
    navigate('resumen')
  },
})

function loadDraft() {
  try {
    return JSON.parse(sessionStorage.getItem(draftKey)) ?? {}
  } catch {
    return {}
  }
}

function persistDraft() {
  if (editId !== null) return
  try {
    sessionStorage.setItem(draftKey, JSON.stringify(draft))
  } catch {
    // El asistente conserva los datos en memoria si el almacenamiento está bloqueado.
  }
}

function clearDraft() {
  if (editId !== null) return
  try {
    sessionStorage.removeItem(draftKey)
  } catch {
    // La navegación y el guardado local de la meta son independientes del borrador.
  }
}

for (const [key, label] of Object.entries(categories)) {
  dataForm.elements.categoria.append(option(key, label))
}
for (const [name, value] of Object.entries(draft.data ?? {})) {
  const field = dataForm.elements.namedItem(name)
  if (field && field !== evidence) field.value = value ?? ''
}
endOfDay.checked = draft.data?.horario_fin === '24:00'
endField.disabled = endOfDay.checked
evidence.checked =
  Boolean(draft.data?.requiere_evidencia) &&
  (Boolean(record?.meta.requiere_evidencia) || goalAi.hasConsent())
dateField.value = draft.pendingDate ?? ''

if (new URLSearchParams(location.search).get('consent') === 'preview') {
  const review = document.createElement('button')
  review.className = 'secondary-button'
  review.type = 'button'
  review.textContent = 'Revisar y aceptar el uso de IA'
  review.addEventListener('click', goalAi.reviewConsent)
  query('#wizard-title').after(review)
}

if (record) {
  const { meta } = record
  query('#editable-heading').hidden = false
  query('#evidence-field').hidden = false
  query('#evidence-help').textContent =
    goalAi.hasConsent() ? '' : (
      'Activar la evidencia requiere aceptar el uso de IA.'
    )
  query('#cancel').href = detailUrl
  const back = query('#edit-back')
  back.href = detailUrl
  back.textContent = `‹ ${meta.nombre}`
  back.hidden = false
  query('#edit-dates').hidden = locked
  dataForm.querySelector('.primary-button').textContent = 'Guardar cambios'
  if (locked) {
    query('#planning-fields').hidden = true
    query('#locked-fields').hidden = false
    const count = lockedSubgoals(record).length
    const notice = query('#edit-notice')
    notice.hidden = false
    notice.textContent = `Edición limitada. Días, tiempo, fechas, horario, modo de inicio y evidencia están bloqueados. Submetas iniciadas o finalizadas: ${count}.`
    const facts = query('#locked-facts')
    detailRow(facts, 'Tiempo total', `${meta.tiempo_total} h`)
    detailRow(
      facts,
      'Fechas de trabajo',
      goalDates(record).map(formatDate).join(', '),
    )
    detailRow(facts, 'Horario diario', schedule(meta))
    detailRow(
      facts,
      'Modo de inicio',
      meta.modo_inicio === 'manual' ? 'Manual' : 'Automático',
    )
    detailRow(
      facts,
      'Requiere evidencia',
      meta.requiere_evidencia ? 'Sí' : 'No',
    )
  }
  saveButton.textContent = 'Guardar cambios'
}

function dataValues() {
  return {
    ...Object.fromEntries(new FormData(dataForm)),
    horario_fin: endOfDay.checked ? '24:00' : endField.value,
    requiere_evidencia: evidence.checked,
  }
}

function fieldError(field, message = '') {
  const output = document.getElementById(`${field.id}-error`)
  if (!output) return
  const description = (field.getAttribute('aria-describedby') ?? '').split(
    /\s+/,
  )
  const descriptions = description.filter((id) => id && id !== output.id)
  if (message) descriptions.unshift(output.id)

  output.textContent = message
  output.hidden = !message
  if (message) field.setAttribute('aria-invalid', 'true')
  else field.removeAttribute('aria-invalid')
  if (descriptions.length)
    field.setAttribute('aria-describedby', descriptions.join(' '))
  else field.removeAttribute('aria-describedby')
}

function renderDataErrorSummary(errors) {
  const names = Object.keys(errors)
  dataErrorSummaryList.replaceChildren()

  if (!names.length) {
    dataErrorSummaryText.textContent = ''
    dataErrorSummary.hidden = true
    return
  }

  const labels = names.map((name) => fieldLabels[name] ?? name)
  const list =
    labels.length > 1 ?
      `${labels.slice(0, -1).join(', ')} y ${labels.at(-1)}`
    : labels[0]

  dataErrorSummaryText.textContent = `Revisa ${names.length} ${names.length === 1 ? 'campo' : 'campos'}: ${list}.`
  dataErrorSummaryList.replaceChildren(
    ...names.map((name) => {
      const item = document.createElement('li')
      const link = document.createElement('a')
      link.href = `#${name}`
      link.textContent = `${fieldLabels[name] ?? name}: ${errors[name]}`
      item.append(link)
      return item
    }),
  )
  dataErrorSummary.hidden = false
}

function showDataErrors(errors) {
  for (const field of dataForm.querySelectorAll('[name]'))
    fieldError(field, errors[field.name])
  renderDataErrorSummary(errors)
  if (Object.keys(errors).length) dataErrorSummary.focus()
}

dataErrorSummaryList.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]')
  if (!link) return
  const field = document.getElementById(link.hash.slice(1))
  if (!field) return
  event.preventDefault()
  field.focus()
})

function calendarDate(value) {
  return new Date(`${value}T00:00:00Z`)
}

function dateKey(value) {
  return value.toISOString().slice(0, 10)
}

function firstDay(value) {
  return calendarDate(`${value.slice(0, 7)}-01`)
}

function updateCalendarSelection() {
  for (const button of calendar.querySelectorAll('button')) {
    const selected = dates.has(button.dataset.date)
    button.setAttribute('aria-pressed', String(selected))
    button.querySelector('span').hidden = !selected
  }
}

function renderDatePlan(showEmptyError = false) {
  const {
    dailyCapacity: capacity,
    error,
    slots,
  } = planWorkDates(dataValues(), dates)
  daysSelected.textContent = String(dates.size)
  dailyCapacity.textContent = `${capacity} h`
  dailyHours.textContent = '—'
  if (slots.length) {
    const largest = slots[0].duration
    const smallest = slots.at(-1).duration
    dailyHours.textContent =
      smallest === largest ? `${largest} h` : `${smallest}–${largest} h`
  }
  datePlanError.textContent =
    dates.size || !capacity || showEmptyError ? error : ''
  return error
}

function renderSelectedDates() {
  const items = [...dates].sort().map((date) => {
    const label = formatDate(date)
    const item = element('li')
    const remove = element('button', 'Quitar', 'secondary-button')
    remove.type = 'button'
    remove.dataset.date = date
    remove.setAttribute('aria-label', `Quitar el ${label}`)
    item.append(element('span', label), remove)
    return item
  })
  selectedDates.replaceChildren(...items)
  noSelectedDates.hidden = dates.size > 0
  updateCalendarSelection()
  renderDatePlan()
}

function renderCalendar() {
  const today = localToday()
  monthHeading.textContent = monthLabel.format(month)
  dateField.min = today
  previousMonth.disabled = dateKey(month) <= dateKey(firstDay(today))
  nextMonth.disabled = dateKey(month).startsWith('9999-12')
  const start = (month.getUTCDay() + 6) % 7
  const cursor = new Date(month)
  const rows = []
  let row = element('tr')
  for (let cell = 0; cell < start; cell++) row.append(element('td'))

  while (cursor.getUTCMonth() === month.getUTCMonth()) {
    const key = dateKey(cursor)
    const button = element('button', cursor.getUTCDate(), 'calendar-day')
    const mark = element('span', ' ✓')
    mark.setAttribute('aria-hidden', 'true')
    button.append(mark)
    button.type = 'button'
    button.dataset.date = key
    button.disabled = key < today
    button.setAttribute('aria-label', fullDate.format(cursor))
    if (key === today) button.setAttribute('aria-current', 'date')
    const cell = element('td')
    cell.append(button)
    row.append(cell)
    if (row.children.length === 7) {
      rows.push(row)
      row = element('tr')
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  }
  if (row.children.length) {
    while (row.children.length < 7) row.append(element('td'))
    rows.push(row)
  }
  calendar.replaceChildren(...rows)
  updateCalendarSelection()
}

function changeMonth(offset) {
  month.setUTCMonth(month.getUTCMonth() + offset)
  renderCalendar()
  if (offset < 0 && previousMonth.disabled) nextMonth.focus()
  if (offset > 0 && nextMonth.disabled) previousMonth.focus()
}

function persistDates() {
  draft.dates = [...dates].sort()
  draft.pendingDate = dateField.value
  delete draft.date
  persistDraft()
}

function addTypedDate() {
  const date = dateField.value
  const error = validateWorkDate(date)
  fieldError(dateField, error)
  if (error) {
    dateField.focus()
    return false
  }

  dates.add(date)
  dateField.value = ''
  persistDates()
  month = firstDay(date)
  renderCalendar()
  renderSelectedDates()
  dateField.focus()
  return true
}

function toggleCalendarDate(date) {
  if (dates.has(date)) dates.delete(date)
  else dates.add(date)
  fieldError(dateField)
  persistDates()
  renderSelectedDates()
}

function renderSummary(data, slots) {
  document.querySelector('#summary-goal').textContent =
    `${data.nombre.trim()} · ${categories[data.categoria]} · ${data.tiempo_total} h`
  document.querySelector('#summary-description').textContent =
    data.descripcion.trim()
  document.querySelector('#summary-schedule').textContent =
    `${schedule(data)} · ${data.requiere_evidencia ? 'Requiere evidencia' : 'Sin evidencia'} · Inicio ${data.modo_inicio === 'manual' ? 'manual' : 'automático'}`
  document.querySelector('#summary-subgoal-count').textContent =
    slots.length === 1 ? '1 submeta' : `${slots.length} submetas`
  document
    .querySelector('#summary-subgoals')
    .replaceChildren(
      ...slots.map((slot) =>
        element(
          'li',
          [slot.nombre, subgoalSchedule(slot)].filter(Boolean).join(' · '),
        ),
      ),
    )
}

function planKey(data) {
  return JSON.stringify([
    data.nombre.trim(),
    data.categoria,
    data.descripcion.trim(),
    Number(data.tiempo_total),
    data.horario_inicio,
    data.horario_fin,
    [...dates].sort(),
  ])
}

function recommendationApplies(data) {
  return !pending && Number(data.tiempo_total) / dates.size > 12
}

function nextAfterRecommendation() {
  navigate(dates.size > 1 ? 'desglose' : 'resumen')
}

function renderRecommendation(data) {
  const key = planKey(data)
  const average = new Intl.NumberFormat('es', {
    maximumFractionDigits: 2,
  }).format(Number(data.tiempo_total) / dates.size)
  query('#recommendation-average').textContent =
    `Tu plan promedia ${average} h por día, más de las 12 h recomendadas. Puedes continuar con tu plan.`
  const facts = query('#recommendation-plan')
  facts.replaceChildren()
  detailRow(facts, 'Meta', data.nombre.trim())
  detailRow(facts, 'Tiempo total', `${data.tiempo_total} h`)
  detailRow(facts, 'Fechas', [...dates].sort().map(formatDate).join(', '))
  detailRow(facts, 'Promedio', `${average} h por día`)
  detailRow(
    facts,
    'Uso de IA',
    goalAi.hasConsent() ? 'Aceptado' : 'Sin aceptación registrada',
  )

  const status = query('#recommendation-status')
  const items = query('#recommendation-items')
  const accept = query('#accept-recommendation')
  items.hidden = true
  accept.hidden = true
  const request = new AbortController()
  recommendationRequest = request
  status.textContent = 'Consultando disponibilidad de recomendaciones…'
  void (async () => {
    try {
      const consent = goalAi.hasConsent() || (await goalAi.requestConsent())
      if (request.signal.aborted) return
      facts.lastElementChild.querySelector('dd').textContent =
        consent ? 'Aceptado' : 'Sin aceptación registrada'
      if (!consent) {
        status.textContent =
          'Recomendaciones no disponibles. No hay aceptación registrada del uso de IA.'
        return
      }
      const suggestions = await goalAi.recommend({
        data,
        dates: [...dates].sort(),
        signal: request.signal,
      })
      if (request.signal.aborted) return
      if (
        !Array.isArray(suggestions) ||
        !suggestions.length ||
        !suggestions.every((item) => typeof item === 'string' && item.trim())
      ) {
        throw new Error('Formato de recomendaciones inválido')
      }
      draft.recommendation = { key, suggestions }
      status.textContent = demo ? 'Recomendación simulada' : 'Generado con IA'
      items.replaceChildren(...suggestions.map((item) => element('li', item)))
      items.hidden = false
      accept.hidden = false
    } catch {
      if (!request.signal.aborted)
        status.textContent = 'Las recomendaciones de IA no están disponibles.'
    }
  })()
}

function decideRecommendation(decision) {
  const key = planKey(dataValues())
  draft.reviewedPlan = key
  if (draft.recommendation?.key === key) {
    draft.recommendation.decision = decision
    draft.recommendation.decidedAt = new Date().toISOString()
  }
  persistDraft()
}

function storedRecommendation(data) {
  const recommendation = draft.recommendation
  if (recommendation?.key !== planKey(data) || !recommendation.decision)
    return undefined
  const { suggestions, decision, decidedAt } = recommendation
  return { sugerencias: suggestions, decision, fecha_decision: decidedAt }
}

function renderWait(data) {
  query('#ai-goal').textContent =
    `${data.nombre.trim()} · ${data.tiempo_total} h en ${dates.size} días`
  query('#ai-status').textContent =
    aiMessage ||
    (pending ?
      'Desglose pendiente. Tu meta está guardada y aún no tiene submetas.'
    : 'No se pudo iniciar el desglose por IA. Puedes armar tu plan manualmente.')
  query('#ai-elapsed').hidden = !aiRun
  query('#ai-delayed').hidden = !aiRun || aiRun.seconds < 60
  query('#retry-ai').hidden = Boolean(aiRun) || aiFinished
  query('#cancel-ai').textContent =
    aiFinished ? 'Ver meta'
    : aiRun ? 'Cancelar espera'
    : record ? 'Volver a la meta'
    : 'Volver al desglose'
}

function stopWaiting() {
  if (!aiRun) return
  const run = aiRun
  aiRun = null
  clearInterval(run.interval)
  run.controller.abort()
}

async function startAiBreakdown() {
  if (aiRun) return
  const data = dataValues()
  const workDates = [...dates].sort()
  const key = planKey(data)
  const run = { controller: new AbortController(), seconds: 0 }
  aiRun = run
  const { signal } = run.controller
  aiFinished = false
  aiMessage = 'Consultando disponibilidad del desglose por IA…'
  draft.aiRequested = key
  persistDraft()
  navigate('espera')
  if (step !== 'espera') {
    stopWaiting()
    return
  }

  try {
    const consent = goalAi.hasConsent() || (await goalAi.requestConsent())
    if (signal.aborted) return
    if (!consent) {
      aiMessage = `No se pudo iniciar el desglose por IA. ${unavailableConsent}`
      return
    }
    if (!record) {
      draft.id ??= newGoalId()
      const saved = createGoal(draft.id, data, workDates, {
        pending: true,
        consent,
        recommendation: storedRecommendation(data),
      })
      if (!saved.meta) {
        aiMessage =
          saved.error || 'No se pudo guardar la meta antes del desglose.'
        return
      }
      clearDraft()
      location.replace(`?id=${saved.meta.id_meta}&paso=espera&iniciar=1`)
      return
    }
    aiMessage = 'Estamos armando tu plan. Puede tardar hasta 2 minutos.'
    const started = Date.now()
    function updateTime() {
      run.seconds = Math.floor((Date.now() - started) / 1000)
      query('#ai-elapsed').textContent =
        `Tiempo transcurrido: ${Math.floor(run.seconds / 60)} min ${run.seconds % 60} s`
      if (run.seconds >= 110) {
        aiMessage =
          pending ?
            'La solicitud agotó el tiempo. Tu meta sigue guardada sin submetas.'
          : 'La solicitud agotó el tiempo. Los cambios siguen pendientes de guardar.'
        stopWaiting()
        renderWait(data)
        return
      }
      renderWait(data)
    }
    updateTime()
    run.interval = setInterval(updateTime, 1000)
    const rows = await goalAi.breakdown({
      id: editId,
      data,
      dates: workDates,
      signal,
    })
    if (signal.aborted) return
    if (
      !Array.isArray(rows) ||
      !rows.every(
        (row) =>
          typeof row?.nombre === 'string' &&
          typeof row.descripcion === 'string' &&
          row.descripcion.trim(),
      )
    ) {
      throw new Error('Formato de desglose inválido')
    }
    if (validateBreakdown(data, workDates, rows).error)
      throw new Error('El desglose no cumple el plan')
    if (!pending) {
      draft.generated = { key, rows }
      navigate('resumen')
      return
    }
    const saved = updateGoal(editId, data, dates, {
      rows,
      mode: 'ia',
      consent,
      expected: record,
    })
    if (!saved.meta) {
      aiMessage = saved.error || 'No se pudo guardar el desglose.'
      return
    }
    aiFinished = true
    aiMessage = `El desglose está listo. Se guardaron ${saved.submetas.length} submetas en tu Agenda.`
  } catch {
    if (!signal.aborted) {
      aiMessage =
        pending ?
          'El desglose por IA falló. Tu meta está guardada sin submetas.'
        : 'El desglose por IA falló. Puedes armar el plan manualmente.'
    }
  } finally {
    if (!signal.aborted) {
      stopWaiting()
      renderWait(data)
    }
  }
}

function summaryPlan(data, plan) {
  const generated = draft.generated
  if (generated && generated.key === planKey(data)) {
    const result = validateBreakdown(data, [...dates], generated.rows)
    if (!result.error) return { ...result, rows: generated.rows, mode: 'ia' }
  }
  if (dates.size === 1) return plan
  if (draft.rowsPlan !== planKey(data))
    return { error: 'Completa el desglose manual.' }
  return {
    ...validateBreakdown(data, [...dates], draft.rows),
    rows: draft.rows,
  }
}

function navigate(requested, historyMode = 'pushState', focus = true) {
  if (startupError) return
  const data = dataValues()
  let target = locked ? 'datos' : requested
  const dataErrors = target !== 'datos' ? validateGoalData(data) : null
  if (dataErrors && Object.keys(dataErrors).length) target = 'datos'
  const plannedStep = !['datos', 'fechas'].includes(target)
  const plan = plannedStep ? planWorkDates(data, dates) : null
  if (
    plannedStep &&
    (plan.error || dateField.value || dateField.validity.badInput)
  )
    target = 'fechas'
  if (target === 'recomendacion' && !recommendationApplies(data))
    target = 'fechas'
  if (target === 'espera' && !pending && draft.aiRequested !== planKey(data))
    target = 'desglose'
  if (
    ['desglose', 'submetas', 'resumen'].includes(target) &&
    recommendationApplies(data) &&
    draft.reviewedPlan !== planKey(data)
  )
    target = 'recomendacion'
  if (dates.size < 2 && ['desglose', 'submetas', 'espera'].includes(target))
    target = 'fechas'
  let summary
  if (target === 'resumen') {
    summary = summaryPlan(data, plan)
    if (summary.error) target = 'submetas'
  }

  recommendationRequest?.abort()
  if (target !== 'espera') stopWaiting()
  for (const section of sections) section.hidden = section.id !== target
  const activeIndex = progress.findIndex((item) => item.dataset.step === target)
  const showProgress = !(
    locked ||
    target === 'espera' ||
    (record && target === 'datos')
  )
  progressList.hidden = !showProgress
  for (const [index, item] of progress.entries()) {
    if (index === activeIndex) item.setAttribute('aria-current', 'step')
    else item.removeAttribute('aria-current')
  }
  const mobileProgress = query('#mobile-progress')
  mobileProgress.hidden = !showProgress
  if (showProgress)
    mobileProgress.textContent = `Paso ${activeIndex + 1} de ${progress.length} · ${progress[activeIndex].textContent}`

  pageTitle.textContent =
    target === 'submetas' ? 'Desglose manual'
    : target === 'espera' ? 'Desglose con IA'
    : record ? 'Editar meta'
    : 'Nueva meta'
  document.title = `${pageTitle.textContent} · FocusStrike`
  if (target === 'fechas') {
    const today = localToday()
    const selected = [...dates]
      .sort()
      .find((date) => !validateWorkDate(date, today))
    month = firstDay(selected ?? today)
    renderCalendar()
    renderSelectedDates()
  }
  if (target === 'recomendacion') renderRecommendation(data)
  if (target === 'desglose') {
    query('#breakdown-overview').textContent =
      `${data.nombre.trim()} · ${dates.size} días · ${data.tiempo_total} h`
  }
  if (target === 'submetas') renderManual(data, plan.slots, draft.rows)
  if (target === 'espera') renderWait(data)
  if (target === 'resumen') renderSummary(data, summary.slots)

  if (historyMode && (target !== step || target !== requested)) {
    const url = new URL(location.href)
    url.searchParams.delete('iniciar')
    if (target === 'datos') url.searchParams.delete('paso')
    else url.searchParams.set('paso', target)
    history[historyMode](null, '', url)
  }
  step = target
  if (!focus) return
  if (dataErrors && Object.keys(dataErrors).length) showDataErrors(dataErrors)
  else document.getElementById(`${step}-title`).focus()
}

function routeStep() {
  const value = new URLSearchParams(location.search).get('paso')
  return sections.some((section) => section.id === value) ? value : 'datos'
}

async function ensureEvidenceConsent() {
  if (
    !evidence.checked ||
    record?.meta.requiere_evidencia ||
    goalAi.hasConsent()
  )
    return true
  try {
    if (await goalAi.requestConsent()) return true
  } catch {
    // Un aviso inaccesible conserva el requisito anterior.
  }
  editError.textContent = unavailableConsent
  editError.focus()
  return false
}

function saveEdit(data, options = {}) {
  const result = updateGoal(editId, data, dates, {
    ...options,
    expected: record,
    consent: goalAi.hasConsent(),
    recommendation: storedRecommendation(data),
  })
  if (result.meta) {
    location.replace(`${detailUrl}&resultado=actualizada`)
    return true
  }
  if (result.fieldErrors) {
    navigate('datos')
    showDataErrors(result.fieldErrors)
    return false
  }
  if (result.conflict) {
    showConflict(query('#goal-conflict'), {
      code: result.conflict,
      message: result.error,
      actions: [{ href: detailUrl, label: 'Volver a la meta' }],
    })
    return false
  }
  throw new Error(result.error)
}

dataForm.addEventListener('input', (event) => {
  if (event.target === endOfDay) endField.disabled = endOfDay.checked
  fieldError(event.target === endOfDay ? endField : event.target)
  renderDataErrorSummary({})
  editError.textContent = ''
  draft.data = dataValues()
  persistDraft()
})
dataForm.addEventListener('submit', async (event) => {
  event.preventDefault()
  const data = dataValues()
  const changed = record && planningChanged(record, data, dates)
  const editDates = event.submitter?.value === 'fechas'
  const errors =
    record && (locked || (!changed && !editDates)) ?
      validateGoalDetails(data)
    : validateGoalData(data)
  showDataErrors(errors)
  if (Object.keys(errors).length) return
  const buttons = [...dataForm.querySelectorAll('[type="submit"]')]
  if (buttons.some((button) => button.disabled)) return
  for (const button of buttons) button.disabled = true
  try {
    if (!(await ensureEvidenceConsent())) return
    draft.data = data
    persistDraft()
    if (record && (locked || (!changed && !pending && !editDates))) {
      saveEdit(data)
      return
    }
    navigate('fechas')
  } catch (error) {
    editError.textContent = error.message || 'No se pudo guardar la meta.'
    editError.focus()
  } finally {
    for (const button of buttons) button.disabled = false
  }
})

calendar.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-date]')
  if (button && !button.disabled) toggleCalendarDate(button.dataset.date)
})
selectedDates.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-date]')
  if (!button) return
  const index = [...selectedDates.querySelectorAll('button')].indexOf(button)
  dates.delete(button.dataset.date)
  persistDates()
  renderSelectedDates()
  const remaining = selectedDates.querySelectorAll('button')
  const focusTarget =
    remaining[Math.min(index, remaining.length - 1)] ?? dateField
  focusTarget.focus()
})
dateField.addEventListener('input', () => {
  fieldError(dateField)
  persistDates()
})
document.querySelector('#add-date').addEventListener('click', addTypedDate)
previousMonth.addEventListener('click', () => changeMonth(-1))
nextMonth.addEventListener('click', () => changeMonth(1))
dateForm.addEventListener('submit', (event) => {
  event.preventDefault()
  if ((dateField.value || dateField.validity.badInput) && !addTypedDate())
    return
  fieldError(dateField)
  if (renderDatePlan(true)) {
    datePlanError.focus()
    return
  }
  const data = dataValues()
  if (record && !pending && !planningChanged(record, data, dates)) {
    try {
      saveEdit(data)
    } catch (error) {
      datePlanError.textContent = error.message || 'No se pudo guardar la meta.'
      datePlanError.focus()
    }
    return
  }
  if (recommendationApplies(data)) navigate('recomendacion')
  else nextAfterRecommendation()
})

summaryForm.addEventListener('submit', (event) => {
  event.preventDefault()
  if (saveButton.disabled) return
  saveButton.disabled = true
  saveError.hidden = true
  try {
    const data = dataValues()
    const plan = planWorkDates(data, dates)
    if (plan.error) {
      navigate('fechas')
      datePlanError.textContent = plan.error
      datePlanError.focus()
      return
    }
    const summary = summaryPlan(data, plan)
    if (summary.error) {
      navigate('submetas')
      return
    }
    if (record) {
      saveEdit(data, { rows: summary.rows, mode: summary.mode })
      return
    }
    draft.id ??= newGoalId()
    persistDraft()
    const saved = createGoal(draft.id, data, dates, {
      rows: summary.rows,
      consent: goalAi.hasConsent(),
      recommendation: storedRecommendation(data),
    })
    if (saved.meta) {
      clearDraft()
      location.replace(`../?id=${saved.meta.id_meta}`)
      return
    }
    if (saved.fieldErrors) {
      navigate('datos')
      showDataErrors(saved.fieldErrors)
    } else {
      saveError.hidden = false
      saveError.textContent = saved.error
    }
  } catch (error) {
    saveError.hidden = false
    saveError.textContent = error.message || 'No se pudo guardar la meta.'
  } finally {
    saveButton.disabled = false
  }
})

for (const button of document.querySelectorAll('[data-go]')) {
  button.addEventListener('click', () => navigate(button.dataset.go))
}
query('#change-plan').addEventListener('click', () => {
  decideRecommendation('modificada')
  navigate('fechas')
})
query('#skip-recommendation').addEventListener('click', () => {
  decideRecommendation('rechazada')
  nextAfterRecommendation()
})
query('#accept-recommendation').addEventListener('click', () => {
  decideRecommendation('aceptada')
  nextAfterRecommendation()
})
query('#back-from-breakdown').addEventListener('click', () => {
  navigate(recommendationApplies(dataValues()) ? 'recomendacion' : 'fechas')
})
query('#back-from-summary').addEventListener('click', () => {
  navigate(
    dates.size > 1 ?
      draft.generated ?
        'desglose'
      : 'submetas'
    : recommendationApplies(dataValues()) ? 'recomendacion'
    : 'fechas',
  )
})
query('#choose-ai').addEventListener('click', startAiBreakdown)
query('#retry-ai').addEventListener('click', startAiBreakdown)
query('#cancel-ai').addEventListener('click', () => {
  if (pending) location.assign(detailUrl)
  else navigate('desglose')
})
query('#fallback-manual').addEventListener('click', () => navigate('submetas'))
query('#cancel').addEventListener('click', clearDraft)
window.addEventListener('popstate', () => navigate(routeStep(), 'replaceState'))
window.addEventListener('pagehide', stopWaiting)

if (startupError) {
  pageTitle.textContent = 'No se pudo abrir la meta'
  progressList.hidden = true
  const back = query('#edit-back')
  back.hidden = false
  back.textContent = '‹ Mis metas'
  const notice = query('#wizard-error')
  notice.hidden = false
  notice.textContent = startupError
} else {
  navigate(routeStep(), 'replaceState', false)
  if (pending && step === 'espera' && params.get('iniciar') === '1')
    startAiBreakdown()
}

if (
  !editId &&
  new URLSearchParams(location.search).get('conflict') === 'preview'
) {
  showConflict(query('#goal-conflict'), {
    code: planConflict,
    message:
      'Ya no es posible regenerar el desglose porque hay submetas iniciadas.',
    actions: [
      { href: '../', label: 'Volver a Metas' },
      { href: '../../agenda/', label: 'Ver agenda' },
    ],
    examples: true,
  })
}
