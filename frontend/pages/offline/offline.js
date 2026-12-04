import { mountAgendaHeader } from '../agenda/agenda-header.js'
import { readTasks, sortedTasks, taskCard } from '../agenda/agenda-tasks.js'
import { localToday } from '../metas/goal-store.js'
import { registerOfflineWorker } from '../shared/offline-navigation.js'

mountAgendaHeader({ readOnly: true })

const appRoot = new URL('../', location.href)
const tasksList = document.querySelector('#offline-tasks')
const agendaMessage = document.querySelector('#agenda-message')
const retryButton = document.querySelector('#retry')
const retryStatus = document.querySelector('#retry-status')
const returnPage = new URLSearchParams(location.search).get('volver')
const destination = new URL(
  returnPage === 'agenda' ? 'agenda/' : 'home/',
  appRoot,
)

function renderAgenda() {
  try {
    const today = localToday()
    const tasks = sortedTasks(
      readTasks({ includeDemo: false }).filter(
        (task) => task.fecha_programada === today,
      ),
    )
    const items = tasks.map((task) => {
      const item = document.createElement('li')
      item.append(taskCard(task, { readOnly: true }))
      return item
    })
    tasksList.replaceChildren(...items)
    tasksList.hidden = items.length === 0
    agendaMessage.textContent =
      items.length ?
        'Datos guardados en este dispositivo. Pueden estar desactualizados.'
      : 'No hay submetas de hoy guardadas en este dispositivo.'
  } catch {
    tasksList.replaceChildren()
    tasksList.hidden = true
    agendaMessage.textContent =
      'No se pudo leer la agenda guardada en este dispositivo.'
  }
}

async function retry() {
  if (retryButton.disabled) return
  retryButton.disabled = true
  retryStatus.textContent = 'Comprobando la conexión…'

  try {
    const response = await fetch(destination, {
      method: 'HEAD',
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    })
    if (
      response.ok &&
      !response.redirected &&
      response.headers.get('content-type')?.includes('text/html')
    ) {
      location.replace(destination)
      return
    }
  } catch {
    // La próxima comprobación puede iniciarse manualmente o al volver la red.
  }

  retryStatus.textContent = 'Todavía no se puede conectar con FocusStrike.'
  retryButton.disabled = false
}

renderAgenda()
registerOfflineWorker(appRoot)
retryButton.disabled = false
retryButton.addEventListener('click', retry)
window.addEventListener('online', retry)
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    retryButton.disabled = false
    retryStatus.textContent = ''
    renderAgenda()
  }
})
