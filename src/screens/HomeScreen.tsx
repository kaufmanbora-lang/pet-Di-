import { Bell, Camera, ChevronRight, FileText, PawPrint, Plus, Scale, Search, Syringe, Utensils } from 'lucide-react'
import { useMemo, useState } from 'react'
import { EventGlyph } from '../components/EventGlyph'
import { Sheet } from '../components/Sheet'
import { formatAge, formatLongDate, numberWithComma, todayISO } from '../lib/format'
import type { Pet, PetEvent } from '../types'

export type QuickActionKey = 'feeding' | 'weight' | 'vaccine' | 'photo' | 'pet' | 'reminder' | 'event'

interface HomeScreenProps {
  pets: Pet[]
  activePet?: Pet
  events: PetEvent[]
  onSelectPet: (petId: string) => void
  onToggleEvent: (eventId: string) => void
  onOpenProfile: () => void
  onOpenPassport: () => void
  onQuickAction: (action: QuickActionKey) => void
}

const actions = [
  { key: 'feeding' as const, label: 'Кормление', Icon: Utensils },
  { key: 'weight' as const, label: 'Вес', Icon: Scale },
  { key: 'vaccine' as const, label: 'Прививка', Icon: Syringe },
  { key: 'photo' as const, label: 'Фото', Icon: Camera },
]

export function HomeScreen({ pets, activePet, events, onSelectPet, onToggleEvent, onOpenProfile, onOpenPassport, onQuickAction }: HomeScreenProps) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const todayEvents = activePet
    ? events.filter((event) => event.petId === activePet.id && event.date === todayISO()).sort((a, b) => a.time.localeCompare(b.time))
    : []

  const results = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('ru')
    if (!normalized) return []
    return [
      ...pets.filter((pet) => `${pet.name} ${pet.breed} ${pet.species}`.toLocaleLowerCase('ru').includes(normalized)).map((pet) => ({ id: pet.id, title: pet.name, detail: `${pet.species} · ${pet.breed}`, type: 'pet' as const })),
      ...events.filter((event) => `${event.title} ${event.detail}`.toLocaleLowerCase('ru').includes(normalized)).map((event) => ({ id: event.id, title: event.title, detail: `${event.date} · ${event.time}`, type: 'event' as const })),
    ].slice(0, 12)
  }, [events, pets, query])

  return (
    <main className="screen home-screen animate-in">
      <header className="home-header">
        <div><p className="date-kicker">{formatLongDate()}</p><h1>Доброе утро</h1></div>
        <div className="header-actions">
          <button className="icon-button glass" onClick={() => setSearchOpen(true)} aria-label="Поиск"><Search /></button>
          <button className="icon-button glass notification-button" aria-label="Уведомления"><Bell /></button>
        </div>
      </header>

      {activePet ? (
        <article className="pet-hero" aria-label={`Питомец ${activePet.name}`}>
          <img src={activePet.image} alt={activePet.name} />
          <div className="pet-hero-copy">
            <div><h2>{activePet.name}</h2><p>{activePet.breed} · {formatAge(activePet.birthday)}</p><strong><Scale /> {numberWithComma(activePet.weight)} кг</strong></div>
            <button className="hero-button" onClick={onOpenProfile}>Открыть профиль <ChevronRight /></button>
          </div>
        </article>
      ) : (
        <article className="pet-hero-empty surface-card">
          <span><PawPrint /></span>
          <div><h2>Добавьте питомца</h2><p>Фото, кличку и данные заполните сами</p></div>
          <button className="hero-button" onClick={() => onQuickAction('pet')}><Plus /> Добавить</button>
        </article>
      )}

      <div className={pets.length ? 'pet-switcher' : 'pet-switcher is-empty'} aria-label="Выбор питомца">
        {pets.map((pet) => (
          <button className={pet.id === activePet?.id ? 'pet-chip is-active' : 'pet-chip'} key={pet.id} onClick={() => onSelectPet(pet.id)}><img src={pet.image} alt="" /><span>{pet.name}</span></button>
        ))}
        <button className="pet-add-button glass" onClick={() => onQuickAction('pet')} aria-label="Добавить питомца"><Plus /></button>
      </div>

      <section className="today-card surface-card">
        <div className="section-heading">
          <h2>Сегодня</h2>
          <button className="today-plus" onClick={() => onQuickAction('event')} aria-label="Добавить запись на сегодня"><Plus /></button>
        </div>
        {todayEvents.length ? (
          <div className="timeline-list">
            {todayEvents.map((event) => (
              <div className={event.completed ? 'timeline-row is-complete' : 'timeline-row'} key={event.id}>
                <time>{event.time}</time><span className="timeline-icon"><EventGlyph kind={event.kind} /></span><div><strong>{event.title}</strong><span> · {event.detail}</span></div><button className="check-button" onClick={() => onToggleEvent(event.id)} aria-label={event.completed ? 'Вернуть' : 'Выполнить'}><span /></button>
              </div>
            ))}
          </div>
        ) : (
          <button className="today-empty" onClick={() => onQuickAction('event')}><span><Plus /></span><strong>Добавить запись</strong><small>Вы сами укажете, что и когда</small></button>
        )}
      </section>

      <button className="passport-banner" onClick={onOpenPassport}>
        <span className="passport-banner-icon"><FileText /></span><span><strong>Паспорт</strong><small>8 мест для сохранения</small></span><span className="passport-banner-arrow"><ChevronRight /></span>
      </button>

      <section className="quick-section">
        <h2>Быстрые действия</h2>
        <div className="quick-grid">{actions.map(({ key, label, Icon }) => <button className="quick-action surface-card" key={key} onClick={() => onQuickAction(key)}><Icon /><span>{label}</span></button>)}</div>
      </section>

      <Sheet open={searchOpen} onClose={() => setSearchOpen(false)} title="Поиск">
        <label className="search-field"><Search /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Питомец, прививка, запись…" /></label>
        <div className="search-results">
          {!query && <p className="info-note">Поиск работает только по вашим локальным данным.</p>}
          {query && !results.length && <p className="empty-inline">Ничего не найдено</p>}
          {results.map((result) => <button key={`${result.type}-${result.id}`} onClick={() => { if (result.type === 'pet') onSelectPet(result.id); setSearchOpen(false) }}><span><strong>{result.title}</strong><small>{result.detail}</small></span><ChevronRight /></button>)}
        </div>
      </Sheet>
    </main>
  )
}
