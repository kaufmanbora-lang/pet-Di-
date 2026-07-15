import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { EventGlyph } from '../components/EventGlyph'
import { todayISO } from '../lib/format'
import type { Pet, PetEvent } from '../types'

interface CalendarScreenProps {
  pet: Pet
  events: PetEvent[]
  onAdd: () => void
  onToggle: (eventId: string) => void
}

const week = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

export function CalendarScreen({ pet, events, onAdd, onToggle }: CalendarScreenProps) {
  const today = new Date()
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const [selected, setSelected] = useState(todayISO())
  const monthLabel = new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' }).format(month)

  const days = useMemo(() => {
    const firstDay = new Date(month.getFullYear(), month.getMonth(), 1)
    const offset = (firstDay.getDay() + 6) % 7
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    return [
      ...Array.from({ length: offset }, () => null),
      ...Array.from({ length: count }, (_, index) => new Date(month.getFullYear(), month.getMonth(), index + 1)),
    ]
  }, [month])

  const selectedEvents = events
    .filter((event) => event.petId === pet.id && event.date === selected)
    .sort((a, b) => a.time.localeCompare(b.time))

  const changeMonth = (offset: number) => setMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1))

  return (
    <main className="screen inner-screen animate-in">
      <header className="screen-title-row">
        <div><p>{pet.name}</p><h1>Календарь</h1></div>
        <button className="icon-button glass" onClick={onAdd} aria-label="Добавить событие"><Plus /></button>
      </header>

      <section className="calendar-card surface-card">
        <header>
          <button className="icon-button small" onClick={() => changeMonth(-1)} aria-label="Предыдущий месяц"><ChevronLeft /></button>
          <h2>{monthLabel}</h2>
          <button className="icon-button small" onClick={() => changeMonth(1)} aria-label="Следующий месяц"><ChevronRight /></button>
        </header>
        <div className="calendar-week">{week.map((day) => <span key={day}>{day}</span>)}</div>
        <div className="calendar-grid">
          {days.map((date, index) => {
            if (!date) return <span key={`blank-${index}`} />
            const iso = date.toLocaleDateString('sv-SE')
            const hasEvents = events.some((event) => event.petId === pet.id && event.date === iso)
            return (
              <button className={`${iso === selected ? 'is-selected ' : ''}${iso === todayISO() ? 'is-today' : ''}`} key={iso} onClick={() => setSelected(iso)}>
                {date.getDate()}{hasEvents && <i />}
              </button>
            )
          })}
        </div>
      </section>

      <section className="day-agenda">
        <div className="section-heading"><h2>{new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' }).format(new Date(`${selected}T12:00:00`))}</h2><button onClick={onAdd}>Добавить <Plus /></button></div>
        {selectedEvents.length ? selectedEvents.map((event) => (
          <article className={event.completed ? 'agenda-row surface-card is-complete' : 'agenda-row surface-card'} key={event.id}>
            <span className={`event-color ${event.kind}`}><EventGlyph kind={event.kind} /></span>
            <div><time>{event.time}</time><h3>{event.title}</h3><p>{event.detail}</p></div>
            <button className="check-button" onClick={() => onToggle(event.id)} aria-label="Выполнить"><span /></button>
          </article>
        )) : <div className="empty-state surface-card"><span>☁️</span><h3>Свободный день</h3><p>На выбранную дату ничего не запланировано.</p></div>}
      </section>
    </main>
  )
}
