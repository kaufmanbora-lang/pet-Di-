import { Activity, ChevronRight, HeartPulse, Pill, Plus, Scale, ShieldCheck, Stethoscope, Syringe } from 'lucide-react'
import { WeightChart } from '../components/WeightChart'
import { formatAge, formatShortDate, numberWithComma } from '../lib/format'
import type { Pet, PetEvent, WeightEntry } from '../types'

interface HealthScreenProps {
  pet: Pet
  weights: WeightEntry[]
  events: PetEvent[]
  onAddWeight: () => void
  onOpenProfile: () => void
}

export function HealthScreen({ pet, weights, events, onAddWeight, onOpenProfile }: HealthScreenProps) {
  const petWeights = weights.filter((entry) => entry.petId === pet.id)
  const lastVaccine = events.filter((event) => event.petId === pet.id && event.kind === 'vaccine').sort((a, b) => b.date.localeCompare(a.date))[0]
  const values = petWeights.map((entry) => entry.value)
  const min = values.length ? Math.min(...values) : pet.weight
  const max = values.length ? Math.max(...values) : pet.weight
  const avg = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : pet.weight

  return (
    <main className="screen inner-screen animate-in">
      <header className="screen-title-row">
        <div><p>Медицинская карта</p><h1>Здоровье</h1></div>
        <button className="pet-avatar-button" onClick={onOpenProfile}><img src={pet.image} alt={pet.name} /></button>
      </header>

      <section className="health-summary surface-card">
        <div className="health-pet-row">
          <img src={pet.image} alt="" />
          <div><h2>{pet.name}</h2><p>{pet.breed} · {formatAge(pet.birthday)}</p></div>
          <HeartPulse />
        </div>
        <div className="health-metrics">
          <span><strong>{numberWithComma(pet.weight)}</strong><small>кг</small><em>Вес</em></span>
          <span><strong>{pet.activityMinutes ?? 0}</strong><small>мин</small><em>Активность</em></span>
          <span><strong>{events.filter((event) => event.petId === pet.id && event.kind === 'vaccine').length}</strong><small>зап.</small><em>Прививки</em></span>
        </div>
      </section>

      <section className="weight-card surface-card">
        <div className="section-heading"><div><p>Текущий вес</p><h2>{numberWithComma(pet.weight)} кг</h2></div><button className="round-add" onClick={onAddWeight}><Plus /></button></div>
        <WeightChart entries={petWeights} />
        <div className="weight-stats">
          <span><small>Минимум</small><strong>{numberWithComma(min)} кг</strong></span>
          <span><small>Средний</small><strong>{numberWithComma(avg)} кг</strong></span>
          <span><small>Максимум</small><strong>{numberWithComma(max)} кг</strong></span>
        </div>
      </section>

      <section className="health-links">
        <h2>Медицина</h2>
        <div className="settings-list surface-card">
          <button><span className="list-icon blue"><Syringe /></span><span><strong>Прививки</strong><small>{lastVaccine ? `${lastVaccine.title} · ${formatShortDate(lastVaccine.date)}` : 'Нет записей'}</small></span><ChevronRight /></button>
          <button><span className="list-icon purple"><Pill /></span><span><strong>Лекарства</strong><small>{pet.medicines || 'Не принимаются'}</small></span><ChevronRight /></button>
          <button><span className="list-icon red"><ShieldCheck /></span><span><strong>Аллергии</strong><small>{pet.allergies || 'Не указаны'}</small></span><ChevronRight /></button>
          <button><span className="list-icon cyan"><Stethoscope /></span><span><strong>Визиты к врачу</strong><small>Следующий: {formatShortDate(pet.nextVetVisit)}</small></span><ChevronRight /></button>
          <button><span className="list-icon green"><Activity /></span><span><strong>Анализы и документы</strong><small>Заключения, фото и назначения</small></span><ChevronRight /></button>
        </div>
      </section>
    </main>
  )
}
