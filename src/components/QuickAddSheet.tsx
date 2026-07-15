import { Bell, CalendarPlus, Camera, PawPrint, Scale, Syringe, Utensils } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { PetLifeStore } from '../hooks/usePetLifeStore'
import { todayISO } from '../lib/format'
import { compressPhoto } from '../lib/image'
import type { EventKind } from '../types'
import type { QuickActionKey } from '../screens/HomeScreen'
import { Sheet } from './Sheet'

interface QuickAddSheetProps {
  open: boolean
  initialAction: QuickActionKey | null
  store: PetLifeStore
  onClose: () => void
}

const choices = [
  { key: 'feeding' as const, label: 'Кормление', Icon: Utensils },
  { key: 'weight' as const, label: 'Вес', Icon: Scale },
  { key: 'reminder' as const, label: 'Напоминание', Icon: Bell },
  { key: 'vaccine' as const, label: 'Прививка', Icon: Syringe },
  { key: 'event' as const, label: 'Событие', Icon: CalendarPlus },
  { key: 'photo' as const, label: 'Фото', Icon: Camera },
  { key: 'pet' as const, label: 'Питомец', Icon: PawPrint },
]

const titles: Record<QuickActionKey, string> = {
  feeding: 'Новое кормление',
  weight: 'Записать вес',
  reminder: 'Напоминание',
  vaccine: 'Новая прививка',
  event: 'Новое событие',
  photo: 'Добавить фото',
  pet: 'Новый питомец',
}

export function QuickAddSheet({ open, initialAction, store, onClose }: QuickAddSheetProps) {
  const [action, setAction] = useState<QuickActionKey | null>(initialAction)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [image, setImage] = useState('')

  useEffect(() => {
    if (open) {
      setAction(store.activePet ? initialAction : 'pet')
      setError('')
      setBusy(false)
      setImage('')
    }
  }, [initialAction, open, store.activePet])

  const handlePhoto = async (file?: File) => {
    if (!file) return
    setBusy(true)
    try {
      setImage(await compressPhoto(file, 1400, 0.78))
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Не удалось обработать фото')
    } finally {
      setBusy(false)
    }
  }

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!action) return
    const data = new FormData(event.currentTarget)
    const petId = store.activePet?.id ?? ''

    try {
      if (action !== 'pet' && !petId) throw new Error('Сначала добавьте питомца')
      if (action === 'weight') {
        const value = Number(data.get('weight'))
        if (!value) throw new Error('Укажите вес')
        store.addWeight({ petId, value, date: String(data.get('date')) })
      }
      if (action === 'feeding') {
        store.addFeeding({
          petId,
          date: String(data.get('date')),
          time: String(data.get('time')),
          foodType: String(data.get('foodType')),
          amount: Number(data.get('amount')),
          water: Number(data.get('water') || 0),
          treats: String(data.get('treats') || 'Нет'),
        })
      }
      if (action === 'reminder') {
        store.addReminder({ petId, title: String(data.get('title')), date: String(data.get('date')), time: String(data.get('time')) })
      }
      if (action === 'vaccine' || action === 'event') {
        store.addEvent({
          petId,
          kind: action === 'vaccine' ? 'vaccine' : (String(data.get('kind')) as EventKind),
          title: String(data.get('title')),
          detail: String(data.get('detail') || ''),
          date: String(data.get('date')),
          time: String(data.get('time')),
        })
      }
      if (action === 'photo') {
        if (!image) throw new Error('Сначала выберите фотографию')
        store.addPhoto({ petId, image, caption: String(data.get('caption') || ''), album: String(data.get('album') || 'Все фото'), date: String(data.get('date')) })
      }
      if (action === 'pet') {
        store.addPet({
          name: String(data.get('name')),
          species: String(data.get('species')),
          breed: String(data.get('breed')),
          sex: String(data.get('sex')) as 'Самец' | 'Самка' | 'Не указан',
          birthday: String(data.get('birthday')),
          weight: Number(data.get('weight')),
          height: Number(data.get('height')) || undefined,
          color: String(data.get('color')),
          chipNumber: String(data.get('chipNumber') || ''),
          passportNumber: String(data.get('passportNumber') || ''),
          notes: String(data.get('notes') || ''),
          image: image || './assets/pet-life-icon.png',
        })
      }
      onClose()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Проверьте поля')
    }
  }

  return (
    <Sheet open={open} onClose={onClose} title={action ? titles[action] : 'Быстро добавить'} className="quick-add-sheet">
      {!action ? (
        <div className="add-choice-grid">
          {choices.map(({ key, label, Icon }) => <button key={key} onClick={() => setAction(key)}><span><Icon /></span>{label}</button>)}
        </div>
      ) : (
        <form className="entry-form" onSubmit={(event) => void submit(event)}>
          {action === 'weight' && <><label><span>Вес, кг</span><input name="weight" type="number" inputMode="decimal" min="0.1" step="0.1" defaultValue={store.activePet?.weight ?? ''} required /></label><label><span>Дата</span><input name="date" type="date" defaultValue={todayISO()} required /></label></>}
          {action === 'feeding' && <><label><span>Тип корма</span><input name="foodType" defaultValue="Сухой корм" required /></label><div className="form-grid"><label><span>Количество, г</span><input name="amount" type="number" inputMode="numeric" defaultValue="180" required /></label><label><span>Вода, мл</span><input name="water" type="number" inputMode="numeric" defaultValue="250" /></label></div><label><span>Лакомства</span><input name="treats" placeholder="Например, печенье" /></label><div className="form-grid"><label><span>Дата</span><input name="date" type="date" defaultValue={todayISO()} required /></label><label><span>Время</span><input name="time" type="time" defaultValue="08:00" required /></label></div></>}
          {action === 'reminder' && <><label><span>Что напомнить</span><input name="title" placeholder="Купить корм" required /></label><div className="form-grid"><label><span>Дата</span><input name="date" type="date" defaultValue={todayISO()} required /></label><label><span>Время</span><input name="time" type="time" defaultValue="18:00" required /></label></div></>}
          {(action === 'vaccine' || action === 'event') && <><label><span>{action === 'vaccine' ? 'Название вакцины' : 'Название'}</span><input name="title" placeholder={action === 'vaccine' ? 'Nobivac DHPPi' : 'Посещение врача'} required /></label>{action === 'event' && <label><span>Тип события</span><select name="kind" defaultValue="vet"><option value="vet">Ветеринар</option><option value="medicine">Лекарство</option><option value="grooming">Стрижка</option><option value="bath">Купание</option><option value="protection">Клещи и блохи</option><option value="birthday">День рождения</option><option value="other">Другое</option></select></label>}<label><span>{action === 'vaccine' ? 'Клиника и врач' : 'Подробности'}</span><input name="detail" placeholder="ВетСити · доктор Орлова" /></label><div className="form-grid"><label><span>Дата</span><input name="date" type="date" defaultValue={todayISO()} required /></label><label><span>Время</span><input name="time" type="time" defaultValue="12:00" required /></label></div></>}
          {action === 'photo' && <><label className="photo-picker"><input type="file" accept="image/*" capture="environment" onChange={(event) => void handlePhoto(event.target.files?.[0])} />{image ? <img src={image} alt="Предпросмотр" /> : <span><Camera />{busy ? 'Обрабатываем…' : 'Сфотографировать или выбрать'}</span>}</label><label><span>Подпись</span><input name="caption" placeholder="Прогулка в парке" /></label><div className="form-grid"><label><span>Альбом</span><input name="album" defaultValue="Любимые" /></label><label><span>Дата</span><input name="date" type="date" defaultValue={todayISO()} /></label></div></>}
          {action === 'pet' && <><label className="photo-picker compact"><input type="file" accept="image/*" capture="environment" onChange={(event) => void handlePhoto(event.target.files?.[0])} />{image ? <img src={image} alt="Новый питомец" /> : <span><Camera />Добавить фото</span>}</label><div className="form-grid"><label><span>Кличка</span><input name="name" required /></label><label><span>Вид</span><input name="species" placeholder="Собака" required /></label></div><label><span>Порода</span><input name="breed" required /></label><div className="form-grid"><label><span>Пол</span><select name="sex"><option>Самка</option><option>Самец</option><option>Не указан</option></select></label><label><span>Дата рождения</span><input name="birthday" type="date" required /></label></div><div className="form-grid"><label><span>Вес, кг</span><input name="weight" type="number" step="0.1" required /></label><label><span>Рост, см</span><input name="height" type="number" /></label></div><label><span>Окрас</span><input name="color" required /></label><label><span>Номер чипа</span><input name="chipNumber" /></label><label><span>Номер ветпаспорта</span><input name="passportNumber" /></label><label><span>Особые заметки</span><textarea name="notes" rows={3} /></label></>}
          {error && <p className="form-error">{error}</p>}
          <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setAction(null)}>Назад</button><button className="primary-button" type="submit" disabled={busy}>{busy ? 'Подождите…' : 'Сохранить'}</button></div>
        </form>
      )}
    </Sheet>
  )
}
