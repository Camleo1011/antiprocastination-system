const sessionKey = 'focusstrike:demo:session:v1'
const dataPrefix = 'focusstrike:demo:data:v1:'

export function isDemo() {
  try {
    return sessionStorage.getItem(sessionKey) === '1'
  } catch {
    return false
  }
}

export function startDemo() {
  sessionStorage.setItem(sessionKey, '1')
}

export function endDemo() {
  try {
    sessionStorage.removeItem(sessionKey)
  } catch {
    // The demo cannot remain active without session storage.
  }
}

export function demoStorageKey(key) {
  return dataPrefix + key
}

export function scopedStorageKey(key) {
  return isDemo() ? demoStorageKey(key) : key
}
