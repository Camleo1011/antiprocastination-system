const DEMO_KEY = 'focusstrike:demo'

export function isDemo() {
  try {
    return sessionStorage.getItem(DEMO_KEY) === '1'
  } catch {
    return false
  }
}

export function startDemo() {
  try {
    sessionStorage.setItem(DEMO_KEY, '1')
  } catch {}
}
