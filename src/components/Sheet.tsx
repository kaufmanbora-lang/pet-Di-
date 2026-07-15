import type { PropsWithChildren, ReactNode } from 'react'
import { X } from 'lucide-react'

interface SheetProps extends PropsWithChildren {
  open: boolean
  title?: string
  onClose: () => void
  className?: string
  leading?: ReactNode
}

export function Sheet({ open, title, onClose, className = '', leading, children }: SheetProps) {
  if (!open) return null
  return (
    <div className="sheet-layer" role="dialog" aria-modal="true" aria-label={title ?? 'Диалог'}>
      <button className="sheet-scrim" onClick={onClose} aria-label="Закрыть" />
      <section className={`sheet glass ${className}`}>
        <div className="sheet-handle" />
        {(title || leading) && (
          <header className="sheet-header">
            <div>{leading}</div>
            <h2>{title}</h2>
            <button className="icon-button small" onClick={onClose} aria-label="Закрыть">
              <X />
            </button>
          </header>
        )}
        <div className="sheet-body">{children}</div>
      </section>
    </div>
  )
}
