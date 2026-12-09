import { mountClientHeader } from '../../shared/client-header.js'
import { dateLabel } from '../activity-data.js'

const preview = new URLSearchParams(location.search).get('preview') === '1'
mountClientHeader({ root: '../../', current: 'profile', preview })

const catalog = [
  ['Primer paso', 'Inicia tu primera submeta.', '2026-10-20'],
  ['Mil puntos', 'Alcanza 1.000 puntos acumulados.', '2026-10-30'],
  [
    'Segunda oportunidad',
    'Consigue que tu segundo envío sume puntos.',
    '2026-11-02',
  ],
  ['Constante', 'Mantén una racha de 7 días.'],
  ['Imparable', 'Mantén una racha de 30 días.'],
  [
    'Impecable',
    'Cierra una submeta con Excelente en el primer envío del periodo inicial.',
  ],
  [
    'Meta cumplida',
    'Finaliza todas las submetas de una meta multidía habiendo iniciado cada una.',
  ],
]

const list = document.querySelector('#achievement-list')
for (const [name, condition, obtainedDate] of catalog) {
  const row = document.createElement('li')
  const icon = document.createElement('span')
  icon.className = 'achievement-icon'
  icon.setAttribute('aria-hidden', 'true')
  icon.textContent = preview && obtainedDate ? '✓' : '🔒'
  const text = document.createElement('div')
  const title = document.createElement('h3')
  title.textContent = name
  const detail = document.createElement('p')
  detail.textContent = condition
  const status = document.createElement('strong')
  status.textContent =
    preview && obtainedDate ?
      `Obtenido el ${dateLabel.format(new Date(obtainedDate))}`
    : preview ? 'Bloqueado'
    : 'Estado sin datos'
  text.append(title, detail)
  row.append(icon, text, status)
  list.append(row)
}

if (preview) {
  document.querySelector('#achievement-mode').textContent = 'Datos de ejemplo'
  document.querySelector('#achievement-count').textContent =
    '3 de 7 logros obtenidos'
  document.querySelector('#streak-value').textContent = '5 días'
  document.querySelector('#streak-summary').textContent =
    'Máxima: 5 días · Perfecta: 2 días'
  document.querySelector('#streak-next').hidden = false
  const week = document.querySelector('#streak-days')
  for (const [index, label] of [
    'mar',
    'mié',
    'jue',
    'vie',
    'sáb',
    'dom',
    'hoy',
  ].entries()) {
    const item = document.createElement('li')
    const active = index >= 2
    item.dataset.active = String(active)
    item.textContent = `${label} ${active ? '✓' : '–'}`
    item.setAttribute(
      'aria-label',
      `${label}, ${active ? 'con actividad' : 'sin actividad'}`,
    )
    week.append(item)
  }
  week.hidden = false
}
