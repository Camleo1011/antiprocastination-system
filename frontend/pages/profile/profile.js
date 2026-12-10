import { mountActivityCalendar } from '../../components/activity-calendar/calendar.js'
import { mountClientHeader } from '../shared/client-header.js'
import {
  activityRecords,
  localDay,
  previewAccountCreatedOn,
  previewDay,
} from './activity-data.js'

const preview = new URLSearchParams(location.search).get('preview') === '1'
const today = preview ? previewDay : localDay()
const records = activityRecords(preview)
mountClientHeader({ root: '../', current: 'profile', preview })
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
  document.querySelector('#achievements-link').href = './achievements/?preview=1'
  for (const [id, value] of Object.entries({
    name: 'Ana Gómez',
    zone: 'America/Bogota',
    first: '09:02',
    points: '1.240',
    position: '12',
    current: '5 días',
    best: '5 días',
    perfect: '2 días',
  }))
    document.getElementById(id).textContent = value
  document.querySelector('#profile-mode').textContent = 'Datos de ejemplo'
}
