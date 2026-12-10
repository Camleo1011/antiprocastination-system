import './demo-entry.css'
import { demoGoals } from '../agenda/agenda-demo.js'
import { demoStorageKey, endDemo, startDemo } from './demo-mode.js'

const initialized = 'focusstrike:demo:initialized:v1'

function seedDemo() {
  if (localStorage.getItem(initialized)) return
  const now = new Date()
  const records = demoGoals(now)
  const [, active] = records
  const sessions = [
    [1, 25, 'finalizada', active.submetas[0].nombre],
    [2, 25, 'finalizada', 'Repasar vocabulario'],
    [3, 12, 'abandonada', null],
  ]
  const seeds = [
    ...records.map((record) => [
      `focusstrike:goals:v1:${record.meta.id_meta}`,
      record,
    ]),
    ...sessions.map(([daysAgo, minutes, state, name]) => {
      const date = new Date(now)
      date.setDate(date.getDate() - daysAgo)
      date.setHours(10, 0, 0, 0)
      return [
        `focusstrike:pomodoro:v1:example-${daysAgo}`,
        {
          fecha_hora_inicio: date.toISOString(),
          duracion_minutos: minutes,
          estado: state,
          nombre_submeta: name,
        },
      ]
    }),
    ['focusstrike:preferences:v1', { zone: 'America/Bogota', push: true }],
  ]
  for (const [key, value] of seeds) {
    const scoped = demoStorageKey(key)
    if (localStorage.getItem(scoped) === null)
      localStorage.setItem(scoped, JSON.stringify(value))
  }
  localStorage.setItem(initialized, '1')
}

export function mountDemoEntry() {
  endDemo()
  window.addEventListener('pageshow', ({ persisted }) => {
    if (persisted) endDemo()
  })
  const button = document.querySelector('.demo-button')
  const status = document.querySelector('.demo-status')
  button.addEventListener('click', (event) => {
    event.preventDefault()
    try {
      seedDemo()
      startDemo()
    } catch {
      status.textContent = 'Activa el almacenamiento del navegador para probar la demo.'
      return
    }
    location.assign(button.href)
  })
}
