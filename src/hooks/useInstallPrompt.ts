import { useEffect, useMemo, useState } from 'react'

export const useInstallPrompt = () => {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null)
  const [installed, setInstalled] = useState(() => window.matchMedia('(display-mode: standalone)').matches)

  useEffect(() => {
    const capture = (event: BeforeInstallPromptEvent) => {
      event.preventDefault()
      setPromptEvent(event)
    }
    const markInstalled = () => setInstalled(true)
    window.addEventListener('beforeinstallprompt', capture)
    window.addEventListener('appinstalled', markInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', capture)
      window.removeEventListener('appinstalled', markInstalled)
    }
  }, [])

  const isIOS = useMemo(() => /iphone|ipad|ipod/i.test(navigator.userAgent), [])

  const install = async () => {
    if (!promptEvent) return false
    await promptEvent.prompt()
    const result = await promptEvent.userChoice
    if (result.outcome === 'accepted') setPromptEvent(null)
    return result.outcome === 'accepted'
  }

  return { canInstall: Boolean(promptEvent), installed, isIOS, install }
}
