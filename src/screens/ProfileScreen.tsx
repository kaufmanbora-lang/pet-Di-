import { ArrowLeft, Bone, CalendarDays, HeartPulse, Pencil, Pill, Scale, Sparkles, Stethoscope } from 'lucide-react'
import { WeightChart } from '../components/WeightChart'
import { formatAge, formatShortDate, numberWithComma } from '../lib/format'
import type { Pet, WeightEntry } from '../types'

interface ProfileScreenProps {
  pet: Pet
  weights: WeightEntry[]
  onBack: () => void
}

export function ProfileScreen({ pet, weights, onBack }: ProfileScreenProps) {
  const petWeights = weights.filter((entry) => entry.petId === pet.id)
  return (
    <main className="profile-screen animate-in">
      <div className="profile-photo">
        <img src={pet.image} alt={pet.name} />
        <div className="profile-topbar">
          <button className="dark-glass-button" onClick={onBack} aria-label="Назад"><ArrowLeft /></button>
          <button className="dark-glass-button" aria-label="Редактировать"><Pencil /></button>
        </div>
        <div className="profile-name"><h1>{pet.name}</h1><p>{pet.breed}</p></div>
      </div>
      <div className="profile-content">
        <div className="profile-stats surface-card">
          <span><strong>{formatAge(pet.birthday)}</strong><small>Возраст</small></span>
          <span><strong>{numberWithComma(pet.weight)} кг</strong><small>Вес</small></span>
          <span><strong>{pet.height ? `${pet.height} см` : '—'}</strong><small>Рост</small></span>
        </div>
        <section className="profile-section surface-card">
          <div className="section-heading"><div><p>Динамика</p><h2>Вес</h2></div><Scale /></div>
          <WeightChart entries={petWeights} compact />
        </section>
        <section className="profile-section">
          <h2>Забота</h2>
          <div className="info-grid">
            <article className="surface-card"><Stethoscope /><small>Последний визит</small><strong>{formatShortDate(pet.lastVetVisit)}</strong></article>
            <article className="surface-card"><CalendarDays /><small>Следующий визит</small><strong>{formatShortDate(pet.nextVetVisit)}</strong></article>
            <article className="surface-card"><HeartPulse /><small>Активность</small><strong>{pet.activityMinutes ?? 0} минут</strong></article>
            <article className="surface-card"><Bone /><small>Любимая еда</small><strong>{pet.favoriteFood || 'Не указана'}</strong></article>
            <article className="surface-card"><Sparkles /><small>Игрушки</small><strong>{pet.favoriteToys || 'Не указаны'}</strong></article>
            <article className="surface-card"><Pill /><small>Лекарства</small><strong>{pet.medicines || 'Нет'}</strong></article>
          </div>
        </section>
        <section className="profile-section surface-card profile-details">
          <h2>Данные питомца</h2>
          <dl>
            <div><dt>Вид</dt><dd>{pet.species}</dd></div>
            <div><dt>Пол</dt><dd>{pet.sex}</dd></div>
            <div><dt>Окрас</dt><dd>{pet.color}</dd></div>
            <div><dt>Дата рождения</dt><dd>{formatShortDate(pet.birthday)}</dd></div>
            <div><dt>Микрочип</dt><dd>{pet.chipNumber || 'Не указан'}</dd></div>
            <div><dt>№ ветпаспорта</dt><dd>{pet.passportNumber || 'Не указан'}</dd></div>
            <div><dt>Особые заметки</dt><dd>{pet.notes || 'Нет'}</dd></div>
          </dl>
        </section>
      </div>
    </main>
  )
}
