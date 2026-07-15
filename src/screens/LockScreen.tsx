import { ArrowRight, LockKeyhole } from 'lucide-react'
import { useRef, useState } from 'react'

const APP_PIN = '2014'

export function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (pin === APP_PIN) {
      setError('')
      onUnlock()
      return
    }
    setError('Неверный пароль')
    setPin('')
    window.setTimeout(() => inputRef.current?.focus(), 0)
  }

  return (
    <main className="lock-screen animate-in">
      <div className="lock-brand"><img src="./assets/pet-life-icon.png" alt="Pet Life" /><strong>Pet Life</strong></div>
      <section className="lock-card glass">
        <span className="lock-icon"><LockKeyhole /></span>
        <h1>Введите пароль</h1>
        <p>Данные питомцев защищены локальным кодом доступа.</p>
        <form onSubmit={submit}>
          <label className={error ? 'pin-field has-error' : 'pin-field'} onClick={() => inputRef.current?.focus()}>
            <span className="visually-hidden">Пароль</span>
            <input ref={inputRef} autoFocus type="password" inputMode="numeric" autoComplete="off" maxLength={4} value={pin} onChange={(event) => { setPin(event.target.value.replace(/\D/g, '').slice(0, 4)); setError('') }} aria-label="Пароль" />
            <span className="pin-dots" aria-hidden="true">{Array.from({ length: 4 }, (_, index) => <i className={index < pin.length ? 'is-filled' : ''} key={index} />)}</span>
          </label>
          <div className="lock-error" aria-live="polite">{error || 'Введите четыре цифры'}</div>
          <button className="primary-button lock-submit" type="submit" disabled={pin.length !== 4}>Войти <ArrowRight /></button>
        </form>
      </section>
      <small>Без правильного пароля приложение не откроется</small>
    </main>
  )
}
