import { mountActivityCalendar } from '../../../components/activity-calendar/calendar.js'
import { mountClientHeader } from '../../shared/client-header.js'
import {
  activityRecords,
  dateLabel,
  localDay,
  previewDay,
} from '../activity-data.js'

const params = new URLSearchParams(location.search)
const preview = params.get('preview') === '1'
const today = preview ? previewDay : localDay()
const records = activityRecords(preview)
mountClientHeader({ root: '../../', current: 'profile', preview })
document.querySelector('#activity-mode').hidden = !preview

const views = ['calendar', 'table'].map((key) => ({
  key,
  tab: document.querySelector(`#${key}-tab`),
  panel: document.querySelector(`#${key}-panel`),
}))

function selectTab(key, focus = false) {
  for (const view of views) {
    const selected = view.key === key
    view.tab.setAttribute('aria-selected', String(selected))
    view.tab.tabIndex = selected ? 0 : -1
    view.panel.hidden = !selected
    if (selected && focus) view.tab.focus()
  }
}

for (const [index, { key, tab }] of views.entries()) {
  tab.addEventListener('click', () => selectTab(key))
  tab.addEventListener('keydown', (event) => {
    const target = {
      ArrowLeft: 1 - index,
      ArrowRight: 1 - index,
      Home: 0,
      End: 1,
    }[event.key]
    if (target == null) return
    event.preventDefault()
    selectTab(views[target].key, true)
  })
}

mountActivityCalendar(views[0].panel, { records, today })
selectTab(params.get('view') === 'table' ? 'table' : 'calendar')

const days = [...records].sort(([first], [second]) =>
  second.localeCompare(first),
)
const rows = document.querySelector('#activity-rows')
const previous = document.querySelector('#previous')
const next = document.querySelector('#next')
const total = Math.max(1, Math.ceil(days.length / 5))
let page = 1

function render() {
  rows.replaceChildren()
  for (const [date, record] of days.slice((page - 1) * 5, page * 5)) {
    const row = rows.insertRow()
    const heading = document.createElement('th')
    heading.scope = 'row'
    heading.textContent = dateLabel.format(new Date(date))
    row.append(heading)
    for (const value of [record.starts, record.evidence, record.note || '—']) {
      row.insertCell().textContent = value
    }
  }
  if (!days.length) {
    const cell = rows.insertRow().insertCell()
    cell.colSpan = 4
    cell.textContent = 'Aún no hay días activos.'
  }
  previous.disabled = page === 1
  next.disabled = page === total
  document.querySelector('#activity-status').textContent =
    `Página ${page} de ${total}`
}

previous.addEventListener('click', () => {
  page -= 1
  render()
})
next.addEventListener('click', () => {
  page += 1
  render()
})
render()
