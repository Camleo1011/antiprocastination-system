import { demoRanking } from '../shared/demo-ranking.js'
import { isDemo } from '../shared/demo-mode.js'
import { mountClientHeader } from '../shared/client-header.js'

const preview = isDemo()
mountClientHeader({ root: '../', current: 'ranking' })
if (preview) renderPreview()

function renderPreview() {
  const number = new Intl.NumberFormat('es-CO', { minimumGroupingDigits: 1 })
  const records = demoRanking()
  const target = records.findIndex((item) => item.own)
  const own = records[target]
  const size = 5
  const total = Math.ceil(records.length / size)
  const rows = document.querySelector('#ranking-rows')
  const previous = document.querySelector('#previous')
  const next = document.querySelector('#next')
  const jump = document.querySelector('#jump')
  let page = 1

  function render() {
    rows.replaceChildren()
    for (const record of records.slice((page - 1) * size, page * size)) {
      const row = rows.insertRow()
      row.insertCell().textContent = record.position
      const name = row.insertCell()
      name.textContent = record.name
      if (record.own) {
        row.setAttribute('data-own', '')
        row.tabIndex = -1
        const label = document.createElement('span')
        label.className = 'ranking-you'
        label.textContent = 'Tú'
        name.append(label)
      }
      row.insertCell().textContent = number.format(record.score)
    }
    previous.disabled = page === 1
    next.disabled = page === total
    document.querySelector('#ranking-pagination').textContent =
      `Página ${page} de ${total}`
  }

  document.querySelector('#own-place').textContent = own.position
  document.querySelector('#own-score').textContent = number.format(own.score)
  document.querySelector('#ranking-mode').hidden = false
  document.querySelector('.ranking-layout nav').hidden = false
  jump.disabled = false
  previous.addEventListener('click', () => {
    page -= 1
    render()
  })
  next.addEventListener('click', () => {
    page += 1
    render()
  })
  jump.addEventListener('click', () => {
    page = Math.floor(target / size) + 1
    render()
    rows.querySelector('[data-own]').focus()
  })
  render()
}
