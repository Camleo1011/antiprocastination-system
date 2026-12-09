import { mountClientHeader } from '../shared/client-header.js'

const preview = new URLSearchParams(location.search).get('preview') === '1'
mountClientHeader({ root: '../', current: 'ranking', preview })
if (preview) renderPreview()

function renderPreview() {
  const sample = [
    ['Camila Ortiz', 3420],
    ['Daniel Rojas', 2980],
    ['Elena Mora', 2980],
    ['Felipe Arias', 2710],
    ['Gabriela León', 2455],
    ['Lucía Paz', 2190],
    ['Lina Silva', 2120],
    ['Julián Pinto', 1990],
    ['Carlos Peña', 1720],
    ['Mariana Franco', 1410],
    ['Hugo Salas', 1310],
    ['Ana Gómez', 1240, true],
    ['Iván Peña', 1205],
    ['Erika Rivera', 1100],
    ['Luis Torres', 1090],
    ['Sara Vera', 980],
    ['Andrés Gil', 970],
    ['Laura Ocampo', 810],
  ]
  const number = new Intl.NumberFormat('es-CO', { minimumGroupingDigits: 1 })
  let position = 0
  const records = sample.map(([name, score, own], index) => {
    if (sample[index - 1]?.[1] !== score) position = index + 1
    return { name, score, own, position }
  })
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
  document.querySelector('#ranking-mode').textContent = 'Datos de ejemplo'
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
