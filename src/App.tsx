import { useEffect, useState } from 'react'
import { BottomNav, type TabKey } from './components/BottomNav'
import { InstallSheet } from './components/InstallSheet'
import { QuickAddSheet } from './components/QuickAddSheet'
import { useInstallPrompt } from './hooks/useInstallPrompt'
import { usePetLifeStore } from './hooks/usePetLifeStore'
import { CalendarScreen } from './screens/CalendarScreen'
import { HealthScreen } from './screens/HealthScreen'
import { HomeScreen, type QuickActionKey } from './screens/HomeScreen'
import { MoreScreen } from './screens/MoreScreen'
import { NoPetScreen } from './screens/NoPetScreen'
import { LockScreen } from './screens/LockScreen'
import { OnboardingScreen } from './screens/OnboardingScreen'
import { PassportScreen } from './screens/PassportScreen'
import { ProfileScreen } from './screens/ProfileScreen'

export default function App() {
  const store = usePetLifeStore()
  const installPrompt = useInstallPrompt()
  const [unlocked, setUnlocked] = useState(false)
  const [tab, setTab] = useState<TabKey>('home')
  const [profileOpen, setProfileOpen] = useState(false)
  const [passportOpen, setPassportOpen] = useState(false)
  const [installOpen, setInstallOpen] = useState(false)
  const [quickOpen, setQuickOpen] = useState(false)
  const [quickAction, setQuickAction] = useState<QuickActionKey | null>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const target = params.get('open')
    if (target === 'passport') setPassportOpen(true)
    if (target === 'add') {
      setQuickAction(null)
      setQuickOpen(true)
    }
  }, [])

  const openQuickAction = (action: QuickActionKey | null = null) => {
    setQuickAction(store.activePet ? action : 'pet')
    setQuickOpen(true)
  }

  const openProfile = () => store.activePet ? setProfileOpen(true) : openQuickAction('pet')
  const openPassport = () => setPassportOpen(true)

  if (!unlocked) return <LockScreen onUnlock={() => setUnlocked(true)} />

  if (!store.state.settings.onboardingSeen) {
    return <OnboardingScreen onContinue={() => store.updateSettings({ onboardingSeen: true })} />
  }

  if (passportOpen) return <PassportScreen pet={store.activePet} onBack={() => setPassportOpen(false)} />
  if (profileOpen && store.activePet) return <ProfileScreen pet={store.activePet} weights={store.state.weights} onBack={() => setProfileOpen(false)} />

  return (
    <div className="app-root">
      {tab === 'home' && <HomeScreen pets={store.state.pets} activePet={store.activePet} events={store.state.events} onSelectPet={store.setActivePet} onToggleEvent={store.toggleEvent} onOpenProfile={openProfile} onOpenPassport={openPassport} onQuickAction={openQuickAction} />}
      {tab === 'calendar' && (store.activePet ? <CalendarScreen pet={store.activePet} events={store.state.events} onAdd={() => openQuickAction('event')} onToggle={store.toggleEvent} /> : <NoPetScreen title="Календарь" onAdd={() => openQuickAction('pet')} />)}
      {tab === 'health' && (store.activePet ? <HealthScreen pet={store.activePet} weights={store.state.weights} events={store.state.events} onAddWeight={() => openQuickAction('weight')} onOpenProfile={openProfile} /> : <NoPetScreen title="Здоровье" onAdd={() => openQuickAction('pet')} />)}
      {tab === 'more' && (store.activePet ? <MoreScreen store={store} onOpenPassport={openPassport} onOpenProfile={openProfile} onInstall={() => setInstallOpen(true)} onQuickAction={openQuickAction} /> : <NoPetScreen title="Ещё" onAdd={() => openQuickAction('pet')} />)}

      <BottomNav value={tab} onChange={setTab} onAdd={() => openQuickAction(null)} />
      <QuickAddSheet open={quickOpen} initialAction={quickAction} store={store} onClose={() => setQuickOpen(false)} />
      <InstallSheet open={installOpen} onClose={() => setInstallOpen(false)} canInstall={installPrompt.canInstall} installed={installPrompt.installed} isIOS={installPrompt.isIOS} onInstall={installPrompt.install} />
    </div>
  )
}
