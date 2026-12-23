import { useSyncExternalStore } from 'react'

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
}

// Браузер присылает событие один раз при загрузке, поэтому ловим его вне компонентов.
let pending: InstallPromptEvent | null = null
const listeners = new Set<() => void>()

const setPending = (event: InstallPromptEvent | null) => {
  pending = event
  listeners.forEach((listener) => listener())
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  setPending(event as InstallPromptEvent)
})
window.addEventListener('appinstalled', () => setPending(null))

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

export const useCanInstall = () => useSyncExternalStore(subscribe, () => pending !== null)

export const install = async () => {
  const event = pending
  setPending(null)
  await event?.prompt()
}
