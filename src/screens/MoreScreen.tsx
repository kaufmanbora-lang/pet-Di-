import {
  ArrowLeft,
  Bell,
  BookOpen,
  ChevronRight,
  Download,
  Fingerprint,
  Images,
  Languages,
  Palette,
  PieChart,
  Settings,
  Share2,
  ShieldCheck,
  Utensils,
} from 'lucide-react'
import { useState } from 'react'
import { formatShortDate, numberWithComma } from '../lib/format'
import type { PetLifeStore } from '../hooks/usePetLifeStore'
import type { QuickActionKey } from './HomeScreen'

type MoreSection = 'nutrition' | 'album' | 'reminders' | 'stats' | 'settings'

interface MoreScreenProps {
  store: PetLifeStore
  onOpenPassport: () => void
  onOpenProfile: () => void
  onInstall: () => void
  onQuickAction: (action: QuickActionKey) => void
}

const sectionMeta: Record<MoreSection, string> = {
  nutrition: 'Кормление',
  album: 'Фотоальбом',
  reminders: 'Напоминания',
  stats: 'Статистика',
  settings: 'Настройки',
}

export function MoreScreen({ store, onOpenPassport, onOpenProfile, onInstall, onQuickAction }: MoreScreenProps) {
  const { state } = store
  const activePet = store.activePet!
  const [section, setSection] = useState<MoreSection | null>(null)
  const [message, setMessage] = useState('')

  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `pet-life-${new Date().toLocaleDateString('sv-SE')}.json`
    anchor.click()
    URL.revokeObjectURL(url)
    setMessage('Архив данных подготовлен')
  }

  const enableNotifications = async () => {
    if (!('Notification' in window)) {
      setMessage('Этот браузер не поддерживает уведомления')
      return
    }
    const permission = await Notification.requestPermission()
    store.updateSettings({ notificationsEnabled: permission === 'granted' })
    if (permission === 'granted') {
      try {
        const registration = await navigator.serviceWorker.ready
        await registration.showNotification('Pet Life', { body: 'Уведомления включены 🐾', icon: './assets/pet-life-icon.png' })
      } catch {
        new Notification('Pet Life', { body: 'Уведомления включены 🐾' })
      }
      setMessage('Уведомления включены')
    } else {
      setMessage('Разрешение на уведомления не выдано')
    }
  }

  const enableBiometrics = async () => {
    if (!window.PublicKeyCredential || !navigator.credentials) {
      setMessage('Биометрия недоступна в этом браузере')
      return
    }
    try {
      const credential = await navigator.credentials.create({
        publicKey: {
          challenge: crypto.getRandomValues(new Uint8Array(32)),
          rp: { name: 'Pet Life' },
          user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'pet-life-owner', displayName: 'Владелец Pet Life' },
          pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
          authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' },
          timeout: 60000,
        },
      })
      if (credential) {
        localStorage.setItem('pet-life:biometric-id', credential.id)
        store.updateSettings({ biometricEnabled: true })
        setMessage('Защита устройства подключена')
      }
    } catch {
      setMessage('Настройка отменена или недоступна без HTTPS')
    }
  }

  if (section) {
    return (
      <main className="screen inner-screen more-detail animate-in">
        <header className="detail-header"><button className="icon-button glass" onClick={() => setSection(null)}><ArrowLeft /></button><h1>{sectionMeta[section]}</h1><span /></header>
        {section === 'nutrition' && (
          <>
            <section className="nutrition-hero surface-card"><div><p>Сегодня</p><h2>{state.feedings.filter((item) => item.petId === activePet.id && item.date === new Date().toLocaleDateString('sv-SE')).reduce((sum, item) => sum + item.amount, 0)} г</h2><span>Дневная порция: 360 г</span></div><Utensils /></section>
            <button className="primary-button wide" onClick={() => onQuickAction('feeding')}>Добавить кормление</button>
            <section className="section-stack"><h2>История</h2>{state.feedings.filter((item) => item.petId === activePet.id).sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`)).map((item) => <article className="history-row surface-card" key={item.id}><span className="list-icon blue"><Utensils /></span><div><h3>{item.foodType}</h3><p>{formatShortDate(item.date)} · {item.time}</p></div><strong>{item.amount} г</strong></article>)}</section>
            <section className="surface-card schedule-card"><div><h2>Ежедневное расписание</h2><p>08:00 и 20:00 · напоминать за 10 минут</p></div><button className="toggle is-on"><span /></button></section>
          </>
        )}
        {section === 'album' && (
          <>
            <div className="album-grid"><button className="album-add surface-card" onClick={() => onQuickAction('photo')}>＋<span>Добавить фото</span></button>{state.photos.filter((photo) => photo.petId === activePet.id).sort((a, b) => b.date.localeCompare(a.date)).map((photo) => <figure key={photo.id}><img src={photo.image} alt={photo.caption || activePet.name} /><figcaption>{photo.caption || formatShortDate(photo.date)}</figcaption></figure>)}</div>
            <p className="info-note">Новые снимки сохраняются на этом устройстве и сортируются по дате.</p>
          </>
        )}
        {section === 'reminders' && (
          <>
            <button className="primary-button wide" onClick={() => onQuickAction('reminder')}>Новое напоминание</button>
            <section className="section-stack"><h2>Ближайшие</h2>{state.reminders.filter((item) => item.petId === activePet.id).map((item) => <article className="history-row surface-card" key={item.id}><span className="list-icon purple"><Bell /></span><div><h3>{item.title}</h3><p>{formatShortDate(item.date)} · {item.time}</p></div><button className="check-button"><span /></button></article>)}</section>
          </>
        )}
        {section === 'stats' && (
          <>
            <section className="stats-hero surface-card"><p>Активность за месяц</p><strong>{activePet.activityMinutes ? activePet.activityMinutes * 24 : 0}</strong><span>минут вместе</span><div className="mini-bars">{[48, 66, 54, 82, 70, 92, 76].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div></section>
            <div className="stat-grid"><article className="surface-card"><small>Кормления</small><strong>{state.feedings.filter((item) => item.petId === activePet.id).length}</strong><span>записей</span></article><article className="surface-card"><small>События</small><strong>{state.events.filter((item) => item.petId === activePet.id).length}</strong><span>в календаре</span></article><article className="surface-card"><small>Выполнено</small><strong>{state.events.filter((item) => item.petId === activePet.id && item.completed).length}</strong><span>напоминаний</span></article><article className="surface-card"><small>Средний вес</small><strong>{numberWithComma(state.weights.filter((item) => item.petId === activePet.id).reduce((sum, item) => sum + item.value, 0) / Math.max(1, state.weights.filter((item) => item.petId === activePet.id).length))}</strong><span>килограмм</span></article></div>
          </>
        )}
        {section === 'settings' && (
          <div className="settings-content">
            <section><h2>Оформление</h2><div className="settings-list surface-card"><div className="setting-row"><span className="list-icon blue"><Palette /></span><div><strong>Тема</strong><small>Системная, светлая или тёмная</small></div></div><div className="segmented-control">{(['system', 'light', 'dark'] as const).map((theme) => <button className={state.settings.theme === theme ? 'is-active' : ''} onClick={() => store.setTheme(theme)} key={theme}>{theme === 'system' ? 'Авто' : theme === 'light' ? 'Светлая' : 'Тёмная'}</button>)}</div><div className="accent-picker"><span>Акцент</span>{['#087ff5', '#6f63ff', '#ff4f7b', '#00a878', '#ff8a00'].map((color) => <button key={color} className={state.settings.accent === color ? 'is-active' : ''} style={{ background: color }} onClick={() => store.setAccent(color)} aria-label={`Цвет ${color}`} />)}</div></div></section>
            <section><h2>Конфиденциальность</h2><div className="settings-list surface-card"><button onClick={() => void enableNotifications()}><span className="list-icon purple"><Bell /></span><span><strong>Уведомления</strong><small>{state.settings.notificationsEnabled ? 'Разрешены' : 'Нажмите, чтобы включить'}</small></span><ChevronRight /></button><button onClick={() => void enableBiometrics()}><span className="list-icon green"><Fingerprint /></span><span><strong>Face ID / Touch ID</strong><small>{state.settings.biometricEnabled ? 'Защита подключена' : 'Локальная защита на поддерживаемых устройствах'}</small></span><ChevronRight /></button></div></section>
            <section><h2>Данные</h2><div className="settings-list surface-card"><button onClick={exportData}><span className="list-icon blue"><Download /></span><span><strong>Экспорт данных</strong><small>Скачать резервную копию JSON</small></span><ChevronRight /></button><button onClick={onInstall}><span className="list-icon cyan"><Share2 /></span><span><strong>Установить приложение</strong><small>Добавить Pet Life на экран «Домой»</small></span><ChevronRight /></button><div className="setting-row"><span className="list-icon purple"><Languages /></span><div><strong>Язык</strong><small>Русский</small></div></div></div></section>
            {message && <p className="toast-message">{message}</p>}
          </div>
        )}
      </main>
    )
  }

  return (
    <main className="screen inner-screen animate-in">
      <header className="screen-title-row"><div><p>Все возможности</p><h1>Ещё</h1></div><button className="pet-avatar-button" onClick={onOpenProfile}><img src={activePet.image} alt={activePet.name} /></button></header>
      <button className="more-profile surface-card" onClick={onOpenProfile}><img src={activePet.image} alt="" /><span><strong>{activePet.name}</strong><small>{activePet.breed}</small></span><ChevronRight /></button>
      <section className="more-feature-grid">
        <button className="surface-card" onClick={onOpenPassport}><span className="feature-icon blue"><BookOpen /></span><strong>Паспорт</strong><small>До 8 цифровых копий</small></button>
        <button className="surface-card" onClick={() => setSection('nutrition')}><span className="feature-icon orange"><Utensils /></span><strong>Кормление</strong><small>Рацион и вода</small></button>
        <button className="surface-card" onClick={() => setSection('album')}><span className="feature-icon purple"><Images /></span><strong>Фотоальбом</strong><small>Снимки и подписи</small></button>
        <button className="surface-card" onClick={() => setSection('stats')}><span className="feature-icon green"><PieChart /></span><strong>Статистика</strong><small>Активность и уход</small></button>
      </section>
      <section><h2 className="list-section-title">Организация</h2><div className="settings-list surface-card"><button onClick={() => setSection('reminders')}><span className="list-icon purple"><Bell /></span><span><strong>Напоминания</strong><small>{state.reminders.filter((item) => !item.completed).length} активных</small></span><ChevronRight /></button><button onClick={() => setSection('settings')}><span className="list-icon gray"><Settings /></span><span><strong>Настройки</strong><small>Тема, данные и защита</small></span><ChevronRight /></button><button onClick={onInstall}><span className="list-icon green"><ShieldCheck /></span><span><strong>Установить Pet Life</strong><small>Открывать как приложение</small></span><ChevronRight /></button></div></section>
    </main>
  )
}
