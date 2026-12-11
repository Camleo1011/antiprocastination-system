import { canViewEvidences } from '../../admin-store.js'
import { mountAdminLayout } from '../../admin-ui.js'
import { getExampleEvidence } from '../evidence-demo.js'
import { mountEvidenceDetail } from './evidence-detail.js'

const { main, level } = mountAdminLayout({
  active: 'evidences',
  base: '../../',
})
const params = new URLSearchParams(location.search)
const demo = params.get('demo') === '1'
const id = params.get('id')

mountEvidenceDetail(main, {
  back: demo ? '../?demo=1' : '../',
  id,
  allowed: canViewEvidences(level),
  loadEvidence: demo ? getExampleEvidence : undefined,
  demo,
})
