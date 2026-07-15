import { ArrowRight, BellRing, BookOpen, HeartPulse } from 'lucide-react'

export function OnboardingScreen({ onContinue }: { onContinue: () => void }) {
  return (
    <main className="onboarding-screen animate-in">
      <div className="onboarding-art">
        <div className="onboarding-halo" />
        <img src="./assets/pet-life-icon.png" alt="Pet Life" />
        <span className="floating-glyph one"><HeartPulse /></span>
        <span className="floating-glyph two"><BookOpen /></span>
        <span className="floating-glyph three"><BellRing /></span>
      </div>
      <div className="onboarding-copy">
        <p>Всё важное рядом</p>
        <h1>Забота, которая<br />помнит всё</h1>
        <span>Здоровье, кормление, фотографии и цифровой ветпаспорт каждого питомца — в одном спокойном месте.</span>
      </div>
      <div className="onboarding-dots"><i className="is-active" /><i /><i /></div>
      <button className="primary-button onboarding-button" onClick={onContinue}>Начать <ArrowRight /></button>
      <small>Данные хранятся на этом устройстве</small>
    </main>
  )
}
