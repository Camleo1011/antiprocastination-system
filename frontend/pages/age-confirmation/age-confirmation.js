const form = document.querySelector('.age-confirmation form')
const checkbox = document.querySelector('#age')
const error = document.querySelector('#age-error')
const notice = document.querySelector('.notice')

form.addEventListener('submit', (event) => {
  event.preventDefault()

  if (!checkbox.checked) {
    notice.hidden = true
    error.hidden = false
    checkbox.setAttribute('aria-invalid', 'true')
    checkbox.setAttribute('aria-describedby', 'age-error age-note')
    checkbox.focus()
    return
  }

  notice.hidden = false
})

checkbox.addEventListener('change', () => {
  error.hidden = true
  notice.hidden = true
  checkbox.removeAttribute('aria-invalid')
  checkbox.setAttribute('aria-describedby', 'age-note')
})

form.noValidate = true
form.querySelector('button[type="submit"]').disabled = false
