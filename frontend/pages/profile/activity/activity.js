import { mountActivityCalendar } from '../../../components/activity-calendar/calendar.js'
import { mountClientHeader } from '../../shared/client-header.js'
import {
  activityRecords,
  localDay,
  previewAccountCreatedOn,
  previewDay,
} from '../activity-data.js'

const preview = new URLSearchParams(location.search).get('preview') === '1'
mountClientHeader({ root: '../../', current: 'profile', preview })
document.querySelector('#activity-mode').hidden = !preview
mountActivityCalendar(document.querySelector('#activity'), {
  records: activityRecords(preview),
  today: preview ? previewDay : localDay(),
  accountCreatedOn: preview ? previewAccountCreatedOn : undefined,
  hasEvidenceData: preview,
})
