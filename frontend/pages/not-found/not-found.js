import { mountClientHeader } from '../shared/client-header.js'

const params = new URLSearchParams(location.search)
const admin = params.get('area') === 'admin'
mountClientHeader({ root: '../', preview: params.get('preview') === '1' })
const destination = document.querySelector('#destination')
if (admin) {
  destination.href = '../admin/'
  destination.textContent = 'Ir al panel'
  document.querySelector('#agenda').hidden = true
}

const back = document.querySelector('#back')
back.disabled = false
back.addEventListener('click', () => {
  const previous = document.referrer && new URL(document.referrer)
  if (
    previous &&
    previous.origin === location.origin &&
    previous.pathname !== location.pathname &&
    history.length > 1
  )
    history.back()
  else location.assign(destination.href)
})
