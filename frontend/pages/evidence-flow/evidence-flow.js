import { consentMessage, evidenceService, serviceMessage, unavailableMessage } from './evidence-service.js'
import {
  evaluationLabels,
  evidenceUrl,
  retryable,
  uploadEligibility,
  validateFile,
} from './evidence-model.js'
import {
  evaluationView,
  resultView,
  unavailableView,
  updateUploadWindow,
  uploadView,
} from './evidence-views.js'

const empty = { consent: false, submissions: [], result: null }
const pollMs = 4000
const headings = {
  carga: 'Cargar evidencia',
  evaluacion: 'Evaluación de tu evidencia',
  resultado: 'Resultado de la submeta',
}

export function mountEvidenceFlow(root, context, service = evidenceService) {
  const { id, title, required, getWindow, clock } = context
  let view = context.view
  let snapshot = empty
  let timer
  let stopped = false
  let busy = false

  function eligibility(window = getWindow()) {
    return uploadEligibility({ required, window, ...snapshot })
  }

  function showFeedback(selector, message) {
    root.querySelector(selector).textContent = message
  }

  function showPage(content, describe = true) {
    document.title = `${headings[view]} | FocusStrike`
    root.innerHTML = (describe ? `<h1 tabindex="-1">${headings[view]}</h1>` : '') + content
    if (context.demo) {
      const notice = document.createElement('p')
      notice.className = 'muted'
      notice.textContent = 'Evaluación simulada. Solo se guarda la información del envío en este navegador.'
      root.querySelector('h1').after(notice)
      root.querySelector('.evidence-rules')?.remove()
    }
    root.querySelector('h1').focus()
  }

  function openEvaluation(next) {
    clearInterval(timer)
    view = 'evaluacion'
    history.replaceState(history.state, '', evidenceUrl(id, view))
    renderStatus(next)
  }

  function renderUpload() {
    const { attempt, reason } = eligibility()
    if (!attempt) {
      const link = snapshot.result ? 'resultado' : snapshot.submissions.length ? 'evaluacion' : ''
      showPage(unavailableView(context.escape(reason)) + (link
        ? `<a class="btn" href="${evidenceUrl(id, link)}">${snapshot.result ? 'Ver resultado' : 'Consultar evaluación'}</a>` : ''))
      const window = getWindow()
      if (window.phase === 'initial' && window.elapsed < 80) {
        timer = setInterval(() => {
          const current = getWindow()
          if (current.phase === 'initial' && current.elapsed < 80) return
          load()
        }, 1000)
      }
      return
    }

    if (!snapshot.consent) {
      showPage(unavailableView(consentMessage))
      return
    }

    showPage(uploadView({
      ...context,
      attempt,
      first: snapshot.submissions[0],
      window: getWindow(),
    }), false)
    const form = root.querySelector('form')
    const fieldset = form.querySelector('fieldset')
    const input = form.querySelector('[type="file"]')
    const confirm = form.querySelector('[type="checkbox"]')
    const submit = form.querySelector('[type="submit"]')
    const fileRow = form.querySelector('.evidence-file-row')
    const drop = form.querySelector('.evidence-drop')
    const refresh = form.querySelector('[data-refresh-upload]')
    let file
    let stale = false
    refresh.addEventListener('click', load)

    function select(files) {
      file = files.length === 1 ? files[0] : undefined
      const error = files.length > 1 ? 'Elige un solo archivo por envío.'
        : files.length ? validateFile(file) : ''
      if (error) file = undefined
      input.setAttribute('aria-invalid', String(Boolean(error)))
      showFeedback('#file-error', error)
      if (file) {
        const size = file.size < 1024 ? `${file.size} B`
          : file.size < 1024 ** 2 ? `${(file.size / 1024).toLocaleString('es-CO', { maximumFractionDigits: 1 })} KiB`
          : `${(file.size / 1024 ** 2).toLocaleString('es-CO', { maximumFractionDigits: 1 })} MiB`
        showFeedback('[data-file-name]', `${file.name} · ${size}`)
      }
      fileRow.hidden = !file
      if (!file) input.value = ''
      confirm.checked = false
      showFeedback('[data-action-error]', '')
    }

    input.addEventListener('change', () => select(input.files))
    form.querySelector('[data-remove]').addEventListener('click', () => {
      select([])
      input.focus()
    })
    drop.addEventListener('dragover', (event) => event.preventDefault())
    drop.addEventListener('drop', (event) => {
      event.preventDefault()
      if (busy || submit.disabled) return
      input.value = ''
      select(event.dataTransfer.files)
    })

    function updateClock() {
      const window = getWindow()
      updateUploadWindow(root, attempt, window, clock)
      const current = eligibility(window)
      const blocked = current.attempt !== attempt || !snapshot.consent
      if (!busy && blocked && !submit.disabled) {
        showFeedback('[data-action-error]', current.reason || consentMessage)
      }
      submit.disabled = busy || stale || blocked
      fieldset.disabled = submit.disabled
      refresh.hidden = !stale && !blocked
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault()
      if (busy || stale) return
      const current = eligibility()
      if (current.attempt !== attempt) {
        showFeedback('[data-action-error]', current.reason)
        return
      }
      const error = validateFile(file)
      if (error) {
        if (!root.querySelector('#file-error').textContent) showFeedback('#file-error', error)
        input.setAttribute('aria-invalid', 'true')
        input.focus()
        return
      }
      if (!confirm.checked) {
        showFeedback('[data-action-error]', 'Confirma que quieres usar este envío.')
        confirm.focus()
        return
      }
      busy = true
      updateClock()
      showFeedback('[data-action-error]', '')
      showFeedback('[data-operation]', 'Verificando disponibilidad…')
      let attempted = false
      try {
        snapshot = await service.read(id)
        if (stopped) return
        const check = eligibility()
        if (check.attempt !== attempt || !snapshot.consent) {
          showFeedback('[data-action-error]', check.reason || consentMessage)
          return
        }
        showFeedback('[data-operation]', 'Enviando evidencia…')
        attempted = true
        const next = await service.submit(id, file, attempt, snapshot)
        if (!stopped) openEvaluation(next)
      } catch (error) {
        if (stopped) return
        stale = !attempted || ![413, 415, 422].includes(error?.status)
        showFeedback('[data-action-error]', serviceMessage(error, attempted
          ? 'No pudimos confirmar la carga. Consulta los envíos antes de repetirla.'
          : 'No pudimos verificar los envíos. Vuelve a consultarlos.'))
      } finally {
        busy = false
        if (!stopped && form.isConnected) {
          showFeedback('[data-operation]', '')
          updateClock()
          if (document.activeElement === document.body) {
            if (!refresh.hidden) refresh.focus()
            else if (!submit.disabled) submit.focus()
          }
        }
      }
    })

    updateClock()
    timer = setInterval(updateClock, 1000)
  }

  function renderStatus(initial) {
    showPage(`
      <p class="evidence-live" role="status" data-evaluation-live></p>
      <p class="evidence-error" role="alert" data-evaluation-error></p>
      <div data-evaluation-cards></div>`)
    const cards = root.querySelector('[data-evaluation-cards]')
    const heading = root.querySelector('h1')
    let markup
    let stale = false

    function draw() {
      const properties = { ...context, snapshot, eligibility: eligibility(), stale }
      const nextMarkup = view === 'evaluacion' ? evaluationView(properties) : resultView(properties)
      if (nextMarkup === markup) return
      const focused = document.activeElement
      const restoreFocus = cards.contains(focused)
      markup = nextMarkup
      cards.innerHTML = markup
      if (restoreFocus) {
        const replacement = [...cards.querySelectorAll('button:not(:disabled), a')].find((control) =>
          focused.dataset.retry ? control.dataset.retry === focused.dataset.retry : control.href === focused.href)
        const nextFocus = replacement ?? heading
        nextFocus.focus()
      }
    }

    function update(next) {
      const announcements = []
      if (view === 'evaluacion') {
        for (const submission of next.submissions) {
          const previous = markup === undefined ? undefined : snapshot.submissions.find(({ id }) => id === submission.id)
          if (previous?.status !== submission.status) {
            announcements.push(`Envío ${submission.attempt}: ${evaluationLabels[submission.status]}.`)
          }
        }
      }
      if (next.result && (markup === undefined || !snapshot.result)) announcements.push('El resultado final está disponible.')
      snapshot = next
      if (announcements.length) showFeedback('[data-evaluation-live]', announcements.join(' '))
      draw()
      if (snapshot.result) clearInterval(timer)
    }

    cards.addEventListener('click', async (event) => {
      const button = event.target.closest('[data-retry]')
      if (!button || busy || stale || !snapshot.consent) return
      const submission = snapshot.submissions.find(({ id }) => id === button.dataset.retry)
      if (!retryable(submission, snapshot.result)) return
      busy = true
      button.disabled = true
      showFeedback('[data-evaluation-error]', '')
      showFeedback('[data-evaluation-live]', 'Solicitando reintento…')
      try {
        const next = await service.retry(id, submission.id, snapshot)
        if (stopped) return
        showFeedback('[data-evaluation-live]', 'Reintento solicitado.')
        update(next)
      } catch (error) {
        if (!stopped) {
          stale = true
          showFeedback('[data-evaluation-live]', '')
          showFeedback('[data-evaluation-error]', serviceMessage(error, 'No pudimos confirmar el reintento. Volveremos a consultar el estado.'))
          draw()
        }
      } finally {
        busy = false
        if (button.isConnected && !stale) button.disabled = false
        if (!stopped && document.activeElement === document.body) (button.isConnected && !button.disabled ? button : heading).focus()
      }
    })

    update(initial)
    if (snapshot.result) return
    timer = setInterval(async () => {
      if (busy) return
      busy = true
      try {
        const next = await service.read(id)
        if (stopped) return
        stale = false
        update(next)
        showFeedback('[data-evaluation-error]', '')
      } catch (error) {
        if (stopped) return
        stale = true
        draw()
        showFeedback('[data-evaluation-error]', serviceMessage(error, 'No pudimos actualizar el estado. Volveremos a consultarlo.'))
      } finally {
        busy = false
      }
    }, pollMs)
  }

  async function load() {
    clearInterval(timer)
    if (!required) {
      showPage(unavailableView('Esta meta no requiere evidencia.'))
      return
    }
    if (!service.available) {
      showPage(unavailableView(unavailableMessage) + (view === 'resultado' ? '<a class="btn" href="../agenda/">Volver a la agenda</a>' : ''))
      return
    }
    showPage('<p role="status">Cargando estado de las evidencias…</p>')
    try {
      snapshot = await service.read(id)
    } catch (error) {
      if (stopped) return
      const message = serviceMessage(error, 'No pudimos cargar el estado de las evidencias.')
      showPage(`<p role="alert">${message}</p><button class="btn" type="button">Volver a cargar</button>`)
      root.querySelector('button').addEventListener('click', load)
      return
    }
    if (stopped) return

    if (view === 'carga') renderUpload()
    else renderStatus(snapshot)
  }

  load()
  return () => {
    stopped = true
    clearInterval(timer)
  }
}
