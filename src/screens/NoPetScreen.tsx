import { PawPrint, Plus } from 'lucide-react'

interface NoPetScreenProps {
  title: string
  onAdd: () => void
}

export function NoPetScreen({ title, onAdd }: NoPetScreenProps) {
  return (
    <main className="screen inner-screen animate-in no-pet-screen">
      <header className="screen-title-row"><div><p>Pet Life</p><h1>{title}</h1></div></header>
      <section className="no-pet-card surface-card">
        <span><PawPrint /></span>
        <h2>Добавьте питомца</h2>
        <p>Здесь появятся только ваши данные. Они сохраняются локально на этом устройстве.</p>
        <button className="primary-button" onClick={onAdd}><Plus /> Добавить питомца</button>
      </section>
    </main>
  )
}
