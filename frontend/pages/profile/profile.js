import { demoRanking } from '../shared/demo-ranking.js'
import { isDemo, scopedStorageKey } from '../shared/demo-mode.js'
import { mountActivityCalendar } from '../../components/activity-calendar/calendar.js'
import { mountClientHeader } from '../shared/client-header.js'
import {
  activityRecords,
  localDay,
  previewAccountCreatedOn,
} from './activity-data.js'

const preview = isDemo()
const today = localDay()
const records = activityRecords(preview)
mountClientHeader({ root: '../', current: 'profile' })
mountActivityCalendar(document.querySelector('#activity'), {
  records,
  today,
  accountCreatedOn: preview ? previewAccountCreatedOn : undefined,
  hasEvidenceData: preview,
})
document.querySelector('#active').textContent = records.size
document.querySelector('#zone').textContent =
  Intl.DateTimeFormat().resolvedOptions().timeZone

const first = records.get(today)?.first
if (first) {
  document.querySelector('#first').textContent = new Intl.DateTimeFormat(
    'es-CO',
    {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    },
  ).format(first)
}
if (preview) {
  const own = demoRanking().find(({ own }) => own)
  let zone = 'America/Bogota'
  try {
    const key = scopedStorageKey('focusstrike:preferences:v1')
    zone = JSON.parse(localStorage.getItem(key))?.zone ?? zone
  } catch {
    // Keep the demo's default if the saved preferences are unavailable.
  }
  for (const [id, value] of Object.entries({
    name: 'Ana Gómez',
    zone,
    points: new Intl.NumberFormat('es-CO', { minimumGroupingDigits: 1 }).format(own.score),
    position: own.position,
    current: '5 días',
    best: '5 días',
    perfect: '2 días',
  }))
    document.getElementById(id).textContent = value
  document.querySelector('#profile-mode').hidden = false
}
