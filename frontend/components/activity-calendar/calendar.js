import './calendar.css'

const dayMs = 86_400_000
const formatDay = new Intl.DateTimeFormat('es-CO', {
  dateStyle: 'short',
  timeZone: 'UTC',
})
const formatMonth = new Intl.DateTimeFormat('es-CO', {
  month: 'short',
  timeZone: 'UTC',
})

export function mountActivityCalendar(container, { records, today }) {
  const last = Date.parse(today)
  const yearStart = last - 364 * dayMs
  const first = yearStart - ((new Date(yearStart).getUTCDay() + 6) % 7) * dayMs
  const view = document.createElement('div')
  view.className = 'activity-scroll'
  const grid = document.createElement('div')
  grid.className = 'activity-grid'
  grid.setAttribute('role', 'group')
  grid.setAttribute(
    'aria-label',
    'Calendario de actividad, usa las flechas para cambiar de día',
  )
  const detail = document.createElement('p')
  detail.className = 'client-muted'
  detail.setAttribute('role', 'status')
  const legend = document.createElement('p')
  legend.className = 'activity-legend'
  legend.innerHTML = '<span>○ Sin actividad</span><span>● Con actividad</span>'
  const days = []
  let selected

  function select(index, focus) {
    selected?.setAttribute('tabindex', '-1')
    selected?.setAttribute('aria-pressed', 'false')
    selected = days[index]
    selected.tabIndex = 0
    selected.setAttribute('aria-pressed', 'true')
    detail.textContent = selected.getAttribute('aria-label')
    if (focus) selected.focus()
  }

  for (let time = first; time <= last; time += dayMs) {
    const date = new Date(time)
    const index = days.length
    const row = (index % 7) + 2
    const column = Math.floor(index / 7) + 1
    if (date.getUTCDate() === 1 || index === 0) {
      const month = document.createElement('span')
      month.className = 'activity-month'
      month.style.gridColumn = column
      month.textContent = formatMonth.format(date)
      month.setAttribute('aria-hidden', 'true')
      grid.append(month)
    }
    const day = date.toISOString().slice(0, 10)
    const record = records.get(day)
    const button = document.createElement('button')
    button.type = 'button'
    button.tabIndex = -1
    button.style.gridArea = `${row} / ${column}`
    button.dataset.active = String(Boolean(record))
    button.setAttribute('aria-pressed', 'false')
    button.setAttribute(
      'aria-label',
      record ?
        `${formatDay.format(date)}, activo, ${record.starts} submetas iniciadas, ${record.evidence} evidencias`
      : `${formatDay.format(date)}, sin actividad`,
    )
    if (day === today) button.setAttribute('aria-current', 'date')
    button.addEventListener('click', () => select(index, true))
    button.addEventListener('keydown', (event) => {
      const delta = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[
        event.key
      ]
      if (delta == null) return
      event.preventDefault()
      select(Math.max(0, Math.min(days.length - 1, index + delta)), true)
    })
    days.push(button)
    grid.append(button)
  }

  view.append(grid)
  container.replaceChildren(view, detail, legend)
  select(days.length - 1, false)
  view.scrollLeft = view.scrollWidth
}
