import { CalendarDays, Ellipsis, HeartPulse, House, Plus } from 'lucide-react'

export type TabKey = 'home' | 'calendar' | 'health' | 'more'

interface BottomNavProps {
  value: TabKey
  onChange: (tab: TabKey) => void
  onAdd: () => void
}

const items = [
  { key: 'home' as const, label: 'Главная', Icon: House },
  { key: 'calendar' as const, label: 'Календарь', Icon: CalendarDays },
  { key: 'health' as const, label: 'Здоровье', Icon: HeartPulse },
  { key: 'more' as const, label: 'Ещё', Icon: Ellipsis },
]

export function BottomNav({ value, onChange, onAdd }: BottomNavProps) {
  return (
    <nav className="bottom-nav glass" aria-label="Основная навигация">
      {items.slice(0, 2).map(({ key, label, Icon }) => (
        <button className={value === key ? 'nav-item is-active' : 'nav-item'} onClick={() => onChange(key)} key={key}>
          <Icon aria-hidden="true" />
          <span>{label}</span>
        </button>
      ))}
      <button className="nav-add" onClick={onAdd} aria-label="Быстро добавить">
        <Plus aria-hidden="true" />
      </button>
      {items.slice(2).map(({ key, label, Icon }) => (
        <button className={value === key ? 'nav-item is-active' : 'nav-item'} onClick={() => onChange(key)} key={key}>
          <Icon aria-hidden="true" />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}
