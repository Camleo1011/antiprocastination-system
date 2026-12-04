import {
  categories,
  createGoal,
  localToday,
  newGoalId,
  planWorkDates,
  validateGoalData,
  validateWorkDate,
} from '../goal-store.js'
import {
  element,
  formatDate,
  mountHeader,
  option,
  schedule,
  subgoalSchedule,
} from '../goals-ui.js'

mountHeader('../../', '../')

const draftKey = 'focusstrike:goal-draft:v1'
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

const draft = loadDraft()
const dates = new Set(draft.dates ?? (draft.date ? [draft.date] : []))
let month
let step

function loadDraft() {
  try {
    return JSON.parse(sessionStorage.getItem(draftKey)) ?? {}
  } catch {
    return {}
  }
}

function persistDraft() {
  try {
    sessionStorage.setItem(draftKey, JSON.stringify(draft))
  } catch {
    // El asistente conserva los datos en memoria si el almacenamiento está bloqueado.
  }
}

function clearDraft() {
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
  if (dataForm.elements.namedItem(name))
    dataForm.elements.namedItem(name).value = value
}
endOfDay.checked = draft.data?.horario_fin === '24:00'
endField.disabled = endOfDay.checked
dateField.value = draft.pendingDate ?? ''

function dataValues() {
  return {
    ...Object.fromEntries(new FormData(dataForm)),
    horario_fin: endOfDay.checked ? '24:00' : endField.value,
  }
}

function fieldError(field, message = '') {
  const output = document.getElementById(`${field.id}-error`)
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
    `${schedule(data)} · Sin evidencia · Inicio ${data.modo_inicio === 'manual' ? 'manual' : 'automático'}`
  document.querySelector('#summary-subgoal-count').textContent =
    slots.length === 1 ? '1 submeta' : `${slots.length} submetas`
  document
    .querySelector('#summary-subgoals')
    .replaceChildren(
      ...slots.map((slot) => element('li', subgoalSchedule(slot))),
    )
}

function navigate(requested, historyMode = 'pushState', focus = true) {
  const data = dataValues()
  let target = requested
  const dataErrors = target !== 'datos' ? validateGoalData(data) : null
  if (dataErrors && Object.keys(dataErrors).length) target = 'datos'
  let plan
  if (target === 'resumen') {
    plan = planWorkDates(data, dates)
    if (plan.error || dateField.value || dateField.validity.badInput)
      target = 'fechas'
  }

  for (const item of progress) {
    const active = item.dataset.step === target
    document.getElementById(item.dataset.step).hidden = !active
    if (active) item.setAttribute('aria-current', 'step')
    else item.removeAttribute('aria-current')
  }

  if (target === 'fechas') {
    const today = localToday()
    const selected = [...dates]
      .sort()
      .find((date) => !validateWorkDate(date, today))
    month = firstDay(selected ?? today)
    renderCalendar()
    renderSelectedDates()
  }
  if (target === 'resumen') renderSummary(data, plan.slots)

  if (historyMode && (target !== step || target !== requested)) {
    const url = new URL(location.href)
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
  return value === 'fechas' || value === 'resumen' ? value : 'datos'
}

dataForm.addEventListener('input', (event) => {
  if (event.target === endOfDay) endField.disabled = endOfDay.checked
  fieldError(event.target === endOfDay ? endField : event.target)
  renderDataErrorSummary({})
  draft.data = dataValues()
  persistDraft()
})
dataForm.addEventListener('submit', (event) => {
  event.preventDefault()
  draft.data = dataValues()
  const errors = validateGoalData(draft.data)
  showDataErrors(errors)
  if (Object.keys(errors).length) return
  persistDraft()
  navigate('fechas')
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
  navigate('resumen')
})

summaryForm.addEventListener('submit', (event) => {
  event.preventDefault()
  if (saveButton.disabled) return
  saveButton.disabled = true
  saveError.hidden = true
  try {
    draft.id ??= newGoalId()
    persistDraft()
    const saved = createGoal(draft.id, dataValues(), dates)
    if (saved.meta) {
      clearDraft()
      location.replace(`../?id=${saved.meta.id_meta}`)
      return
    }
    if (Object.keys(saved.fieldErrors).length) {
      navigate('datos')
      showDataErrors(saved.fieldErrors)
    } else {
      navigate('fechas')
      datePlanError.textContent = saved.dateError
      datePlanError.focus()
    }
  } catch {
    saveError.hidden = false
    saveError.textContent =
      'No se pudo guardar la meta. Revisa el almacenamiento del navegador y vuelve a intentar.'
  }
  saveButton.disabled = false
})

for (const button of document.querySelectorAll('[data-go]')) {
  button.addEventListener('click', () => navigate(button.dataset.go))
}

document.querySelector('#cancel').addEventListener('click', clearDraft)
window.addEventListener('popstate', () => navigate(routeStep(), 'replaceState'))
navigate(routeStep(), 'replaceState', false)
