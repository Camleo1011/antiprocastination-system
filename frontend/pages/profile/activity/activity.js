import { isDemo } from '../../shared/demo-mode.js'
import { mountActivityCalendar } from '../../../components/activity-calendar/calendar.js'
import { mountClientHeader } from '../../shared/client-header.js'
import {
  activityRecords,
  localDay,
  previewAccountCreatedOn,
} from '../activity-data.js'

const preview = isDemo()
mountClientHeader({ root: '../../', current: 'profile' })
document.querySelector('#activity-mode').hidden = !preview
mountActivityCalendar(document.querySelector('#activity'), {
  records: activityRecords(preview),
  today: localDay(),
  accountCreatedOn: preview ? previewAccountCreatedOn : undefined,
  hasEvidenceData: preview,
})
