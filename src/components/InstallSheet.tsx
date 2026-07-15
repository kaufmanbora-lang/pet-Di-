import { Download, Share, SquarePlus } from 'lucide-react'
import { Sheet } from './Sheet'

interface InstallSheetProps {
  open: boolean
  onClose: () => void
  canInstall: boolean
  installed: boolean
  isIOS: boolean
  onInstall: () => Promise<boolean>
}

export function InstallSheet({ open, onClose, canInstall, installed, isIOS, onInstall }: InstallSheetProps) {
  return (
    <Sheet open={open} onClose={onClose} title="Установить Pet Life">
      <div className="install-hero">
        <img src="./assets/pet-life-icon.png" alt="Иконка Pet Life" />
        <div>
          <strong>{installed ? 'Pet Life уже установлен' : 'Сайт станет приложением'}</strong>
          <p>Откроется без панели браузера и появится на экране «Домой».</p>
        </div>
      </div>
      {canInstall && !installed ? (
        <button className="primary-button wide" onClick={() => void onInstall()}>
          <Download /> Установить
        </button>
      ) : isIOS && !installed ? (
        <ol className="install-steps">
          <li><span><Share /></span><div><strong>Нажмите «Поделиться»</strong><p>Кнопка находится в панели Safari.</p></div></li>
          <li><span><SquarePlus /></span><div><strong>«На экран Домой»</strong><p>Включите «Открывать как веб‑приложение» и нажмите «Добавить».</p></div></li>
        </ol>
      ) : (
        <p className="info-note">Если кнопки установки нет, откройте сайт в Safari или Chrome через HTTPS.</p>
      )}
    </Sheet>
  )
}
