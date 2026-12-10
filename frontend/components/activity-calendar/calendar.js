import './calendar.css'

const dayMs = 86_400_000
const formatDay = new Intl.DateTimeFormat('es-CO', {
  dateStyle: 'full',
  timeZone: 'UTC',
})
const formatShortDay = new Intl.DateTimeFormat('es-CO', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})
const formatMonth = new Intl.DateTimeFormat('es-CO', {
  month: 'short',
  timeZone: 'UTC',
})

export function mountActivityCalendar(
  container,
  { records, today, accountCreatedOn, hasEvidenceData },
) {
  const currentYear = Number(today.slice(0, 4))
  const recordedYears = Array.from(records.keys(), (day) => Number(day.slice(0, 4)))
  const firstYear =
    accountCreatedOn ?
      Math.min(currentYear, Number(accountCreatedOn.slice(0, 4)))
    : Math.min(currentYear, ...recordedYears)
  const years = Array.from(
    { length: currentYear - firstYear + 1 },
    (_, index) => currentYear - index,
  )
  container.classList.add('activity-calendar')
  container.innerHTML = `
    <div class="activity-detail">
      <p class="activity-tooltip" aria-hidden="true" hidden>
        <strong></strong>
        <span></span>
      </p>
    </div>
    <ul class="activity-years" role="list" aria-label="Años de actividad"></ul>
    <div class="activity-content">
      <div class="activity-scroll">
        <div class="activity-grid" role="group" aria-label="Calendario de actividad. Usa las flechas para cambiar de día."></div>
      </div>
      <p class="activity-legend"><span>Sin actividad</span><span>Con actividad</span></p>
    </div>`

  const yearList = container.querySelector('.activity-years')
  const view = container.querySelector('.activity-scroll')
  const grid = container.querySelector('.activity-grid')
  const tooltip = container.querySelector('.activity-tooltip')
  const tooltipDate = tooltip.querySelector('strong')
  const tooltipStats = tooltip.querySelector('span')
  const days = []
  let selected
  let selectedYear

  for (const year of years) {
    const item = document.createElement('li')
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = year
    button.setAttribute('aria-pressed', 'false')
    button.addEventListener('click', () => selectYear(button, year))
    item.append(button)
    yearList.append(item)
  }

  function show(button) {
    tooltipDate.textContent = button.dataset.label
    tooltipStats.textContent = button.dataset.stats
    tooltip.hidden = false
  }

  function hide() {
    tooltip.hidden = true
  }

  function select(button) {
    if (selected) selected.tabIndex = -1
    selected = button
    selected.tabIndex = 0
  }

  function selectYear(button, year) {
    if (selectedYear === button) return
    selectedYear?.setAttribute('aria-pressed', 'false')
    button.setAttribute('aria-pressed', 'true')
    selectedYear = button
    renderYear(year)
  }

  function renderYear(year) {
    hide()
    const first = Date.parse(`${year}-01-01`)
    const last = Date.parse(`${year}-12-31`)
    const offset = (new Date(first).getUTCDay() + 6) % 7
    const fragment = document.createDocumentFragment()
    days.length = 0
    selected = null
    for (let time = first; time <= last; time += dayMs) {
      const date = new Date(time)
      const day = date.toISOString().slice(0, 10)
      const index = days.length
      const row = ((index + offset) % 7) + 2
      const column = Math.floor((index + offset) / 7) + 1
      if (date.getUTCDate() === 1) {
        const month = document.createElement('span')
        month.className = 'activity-month'
        month.style.gridColumn = column
        month.textContent = formatMonth.format(date)
        month.setAttribute('aria-hidden', 'true')
        fragment.append(month)
      }

      const record = records.get(day)
      const starts = record?.starts ?? 0
      const evidence = record?.evidence ?? 0
      const label = formatDay.format(date)
      const startLabel = starts === 1 ? 'submeta iniciada' : 'submetas iniciadas'
      const evidenceLabel =
        evidence === 1 ? 'evidencia enviada' : 'evidencias enviadas'
      const evidenceStats =
        hasEvidenceData ? `${evidence} ${evidenceLabel}` : 'Evidencias: sin datos'
      const future = day > today
      const stats =
        future ? 'Fecha futura' : `${starts} ${startLabel} · ${evidenceStats}`
      const button = document.createElement('button')
      button.type = 'button'
      button.tabIndex = -1
      button.style.gridArea = `${row} / ${column}`
      button.dataset.index = index
      button.dataset.label = formatShortDay.format(date)
      const shortEvidence =
        hasEvidenceData ?
          `${evidence} ${evidence === 1 ? 'evidencia' : 'evidencias'}`
        : 'Evidencias: sin datos'
      button.dataset.stats =
        future ? stats : `${starts} ${startLabel} · ${shortEvidence}`
      button.dataset.active = String(starts > 0 || evidence > 0)
      if (future) button.dataset.future = ''
      button.setAttribute('aria-label', `${label}. ${stats}`)
      if (day === today) {
        button.setAttribute('aria-current', 'date')
        select(button)
      }
      days.push(button)
      fragment.append(button)
    }
    grid.replaceChildren(fragment)
    if (!selected) select(days[0])
    view.scrollLeft =
      year === currentYear ? selected.offsetLeft - view.clientWidth / 2 : 0
  }

  grid.addEventListener('pointerover', ({ target, pointerType }) => {
    if (pointerType !== 'touch' && target.matches('button')) show(target)
  })
  container.addEventListener('pointerleave', ({ pointerType }) => {
    if (pointerType !== 'touch' && !grid.contains(document.activeElement)) hide()
  })
  grid.addEventListener('focusin', ({ target }) => {
    select(target)
    show(target)
  })
  grid.addEventListener('focusout', ({ relatedTarget }) => {
    if (!grid.contains(relatedTarget)) hide()
  })
  grid.addEventListener('click', ({ target }) => {
    if (target.matches('button')) {
      select(target)
      show(target)
    }
  })
  grid.addEventListener('keydown', (event) => {
    const delta = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[
      event.key
    ]
    if (delta == null) return
    event.preventDefault()
    const index = Number(event.target.dataset.index)
    days[Math.max(0, Math.min(days.length - 1, index + delta))].focus()
  })
  document.addEventListener('pointerdown', ({ target }) => {
    if (!grid.contains(target) && !tooltip.contains(target)) hide()
  })
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') hide()
  })
  selectYear(yearList.querySelector('button'), currentYear)
}
