import {
  ArrowLeft,
  BookOpen,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Ellipsis,
  Images,
  Pencil,
  Plus,
  RefreshCw,
  ScanLine,
  Trash2,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Sheet } from '../components/Sheet'
import { formatAge } from '../lib/format'
import { compressPhoto } from '../lib/image'
import { extractPassportFields, recognizePassport } from '../lib/ocr'
import { deletePassport, getPassports, savePassport } from '../lib/passportDb'
import type { PassportField, PassportPage, PassportRecord, Pet } from '../types'

interface PassportScreenProps {
  pet?: Pet
  onBack: () => void
}

type PassportMode = 'menu' | 'scanner' | 'viewer'

const slots = Array.from({ length: 8 }, (_, index) => index + 1)
const fieldBlueprint = [
  { key: 'name', label: 'Кличка' },
  { key: 'species', label: 'Вид' },
  { key: 'breed', label: 'Порода' },
  { key: 'sex', label: 'Пол' },
  { key: 'birthday', label: 'Дата рождения' },
  { key: 'color', label: 'Окрас' },
  { key: 'chip', label: 'Номер микрочипа' },
  { key: 'passport', label: '№ паспорта' },
]

export function PassportScreen({ pet, onBack }: PassportScreenProps) {
  const [passports, setPassports] = useState<PassportRecord[]>([])
  const [activeSlot, setActiveSlot] = useState(1)
  const [pageIndex, setPageIndex] = useState(0)
  const [mode, setMode] = useState<PassportMode>('menu')
  const [actionsOpen, setActionsOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const cameraInput = useRef<HTMLInputElement>(null)
  const galleryInput = useRef<HTMLInputElement>(null)
  const touchStart = useRef<number | null>(null)

  useEffect(() => {
    void getPassports()
      .then((records) => {
        const ordered = records.sort((a, b) => a.slot - b.slot)
        setPassports(ordered)
        if (ordered.length) setActiveSlot(ordered[0].slot)
      })
      .catch(() => setError('Не удалось открыть локальное хранилище'))
  }, [])

  const activeRecord = useMemo(() => passports.find((passport) => passport.slot === activeSlot), [activeSlot, passports])
  const page = activeRecord?.pages[pageIndex]

  const mergedFields = useMemo<PassportField[]>(() => {
    const allFields = activeRecord?.pages.flatMap((item) => item.fields) ?? []
    return fieldBlueprint.map((blueprint) => ({
      ...blueprint,
      value: allFields.find((field) => field.key === blueprint.key && field.value.trim())?.value ?? '',
    }))
  }, [activeRecord])

  const fieldValue = (key: string, fallback = '') => mergedFields.find((field) => field.key === key)?.value || fallback
  const savedCount = passports.length
  const petName = fieldValue('name', pet?.name || 'Питомец')
  const petBreed = fieldValue('breed', activeRecord?.petBreed || pet?.breed || 'Порода не указана')
  const petBirthday = fieldValue('birthday', activeRecord?.petBirthday || pet?.birthday || '')
  const passportNumber = fieldValue('passport', pet?.passportNumber || 'Номер не распознан')

  const commitRecord = async (record: PassportRecord) => {
    setPassports((current) => [...current.filter((passport) => passport.slot !== record.slot), record].sort((a, b) => a.slot - b.slot))
    await savePassport(record)
  }

  const capture = async (file?: File) => {
    if (!file || busy) return
    setBusy(true)
    setProgress(0)
    setError('')

    try {
      const image = await compressPhoto(file, 2000, 0.86)
      const provisionalPage: PassportPage = {
        id: crypto.randomUUID(),
        image,
        rawText: '',
        fields: [],
        createdAt: new Date().toISOString(),
        status: 'processing',
      }
      const provisionalRecord: PassportRecord = {
        slot: activeSlot,
        title: activeRecord?.title || (pet ? `${pet.name} · паспорт` : `Паспорт ${activeSlot}`),
        petId: activeRecord?.petId || pet?.id,
        petPhoto: activeRecord?.petPhoto || pet?.image || image,
        petBreed: activeRecord?.petBreed || pet?.breed,
        petBirthday: activeRecord?.petBirthday || pet?.birthday,
        pages: [...(activeRecord?.pages ?? []), provisionalPage],
        updatedAt: new Date().toISOString(),
      }
      await commitRecord(provisionalRecord)
      setPageIndex(provisionalRecord.pages.length - 1)

      try {
        const recognized = await recognizePassport(image, setProgress)
        const readyPage: PassportPage = { ...provisionalPage, rawText: recognized.text, fields: recognized.fields, status: 'ready' }
        const recognizedName = recognized.fields.find((field) => field.key === 'name')?.value
        await commitRecord({
          ...provisionalRecord,
          title: recognizedName ? `${recognizedName} · паспорт` : provisionalRecord.title,
          pages: provisionalRecord.pages.map((item) => (item.id === provisionalPage.id ? readyPage : item)),
          updatedAt: new Date().toISOString(),
        })
      } catch (reason) {
        const failedPage: PassportPage = {
          ...provisionalPage,
          status: 'error',
          error: reason instanceof Error ? reason.message : 'Не удалось распознать страницу',
        }
        await commitRecord({
          ...provisionalRecord,
          pages: provisionalRecord.pages.map((item) => (item.id === provisionalPage.id ? failedPage : item)),
          updatedAt: new Date().toISOString(),
        })
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Не удалось сохранить снимок')
    } finally {
      setBusy(false)
      setProgress(0)
      if (cameraInput.current) cameraInput.current.value = ''
      if (galleryInput.current) galleryInput.current.value = ''
    }
  }

  const reRecognize = async () => {
    if (!activeRecord || !page || busy) return
    setBusy(true)
    setProgress(0)
    const processing: PassportRecord = {
      ...activeRecord,
      pages: activeRecord.pages.map((item) => (item.id === page.id ? { ...item, status: 'processing' } : item)),
    }
    await commitRecord(processing)
    try {
      const recognized = await recognizePassport(page.image, setProgress)
      await commitRecord({
        ...processing,
        updatedAt: new Date().toISOString(),
        pages: processing.pages.map((item) => item.id === page.id ? { ...item, rawText: recognized.text, fields: recognized.fields, status: 'ready', error: undefined } : item),
      })
    } catch (reason) {
      await commitRecord({
        ...processing,
        pages: processing.pages.map((item) => item.id === page.id ? { ...item, status: 'error', error: reason instanceof Error ? reason.message : 'Ошибка OCR' } : item),
      })
    } finally {
      setBusy(false)
      setProgress(0)
    }
  }

  const updatePage = async (updatedPage: PassportPage) => {
    if (!activeRecord) return
    const updatedRecord = {
      ...activeRecord,
      pages: activeRecord.pages.map((item) => (item.id === updatedPage.id ? updatedPage : item)),
      updatedAt: new Date().toISOString(),
    }
    const name = updatedPage.fields.find((field) => field.key === 'name')?.value
    if (name) updatedRecord.title = `${name} · паспорт`
    await commitRecord(updatedRecord)
  }

  const updateMergedField = async (key: string, value: string) => {
    if (!activeRecord?.pages.length) return
    const targetIndex = Math.max(0, activeRecord.pages.findIndex((item) => item.fields.some((field) => field.key === key)))
    const target = activeRecord.pages[targetIndex]
    const hasField = target.fields.some((field) => field.key === key)
    const definition = fieldBlueprint.find((item) => item.key === key)
    const fields = hasField
      ? target.fields.map((field) => (field.key === key ? { ...field, value } : field))
      : [...target.fields, { key, label: definition?.label || key, value }]
    const updatedRecord = {
      ...activeRecord,
      title: key === 'name' && value ? `${value} · паспорт` : activeRecord.title,
      pages: activeRecord.pages.map((item, index) => (index === targetIndex ? { ...target, fields } : item)),
      updatedAt: new Date().toISOString(),
    }
    await commitRecord(updatedRecord)
  }

  const changePage = (direction: number) => {
    if (!activeRecord) return
    setPageIndex((current) => Math.min(activeRecord.pages.length - 1, Math.max(0, current + direction)))
  }

  const selectSlot = (slot: number) => {
    setActiveSlot(slot)
    setPageIndex(0)
    setError('')
    setMode('menu')
  }

  const removeActivePassport = async () => {
    if (!activeRecord || !window.confirm(`Удалить «${activeRecord.title}» со всеми страницами?`)) return
    await deletePassport(activeSlot)
    setPassports((current) => current.filter((passport) => passport.slot !== activeSlot))
    setPageIndex(0)
    setActionsOpen(false)
  }

  const swipeEnd = (endX: number) => {
    if (touchStart.current === null) return
    const distance = endX - touchStart.current
    if (Math.abs(distance) > 55) changePage(distance < 0 ? 1 : -1)
    touchStart.current = null
  }

  const openScanner = () => {
    setPageIndex(Math.max(0, (activeRecord?.pages.length ?? 1) - 1))
    setMode('scanner')
  }

  const renderPageStage = (viewer = false) => (
    <>
      <section
        className={`${page ? 'scan-stage has-page' : 'scan-stage'}${viewer ? ' viewer-stage' : ''}`}
        onTouchStart={(event) => { touchStart.current = event.touches[0].clientX }}
        onTouchEnd={(event) => swipeEnd(event.changedTouches[0].clientX)}
      >
        <div className="scan-corner top-left" /><div className="scan-corner top-right" /><div className="scan-corner bottom-left" /><div className="scan-corner bottom-right" />
        {page ? (
          <>
            <img src={page.image} alt={`Страница ${pageIndex + 1}`} />
            {activeRecord && activeRecord.pages.length > 1 && <><button className="page-arrow left" disabled={pageIndex === 0} onClick={() => changePage(-1)} aria-label="Предыдущая страница"><ChevronLeft /></button><button className="page-arrow right" disabled={pageIndex === activeRecord.pages.length - 1} onClick={() => changePage(1)} aria-label="Следующая страница"><ChevronRight /></button></>}
            {page.status === 'processing' && <div className="ocr-overlay"><RefreshCw /><strong>Оцифровываем страницу</strong><span>{Math.round(progress * 100)}%</span><i><b style={{ width: `${Math.max(6, progress * 100)}%` }} /></i></div>}
          </>
        ) : (
          <div className="scan-empty"><ScanLine /><p>Поместите страницу в рамку</p><span>Снимок сохранится только на этом устройстве</span></div>
        )}
      </section>
      {activeRecord?.pages.length ? (
        <div className="page-position"><span>Страница {pageIndex + 1} из {activeRecord.pages.length}</span><div>{activeRecord.pages.map((item, index) => <button key={item.id} className={index === pageIndex ? 'is-active' : ''} onClick={() => setPageIndex(index)} aria-label={`Страница ${index + 1}`} />)}</div></div>
      ) : <div className="page-position empty"><span>Паспорт ещё не отсканирован</span></div>}
    </>
  )

  const renderDigitizedPanel = () => page ? (
    <section className="digitized-panel">
      <header><div><small>Оцифрованные данные</small><h2>{activeRecord?.title}</h2></div><button onClick={() => void reRecognize()} disabled={busy}><RefreshCw /> Повторить OCR</button></header>
      {page.fields.length ? <div className="field-rows">{page.fields.map((field, index) => <label key={`${field.key}-${index}`}><span>{field.label}</span><input value={field.value} placeholder="Не распознано" onChange={(event) => {
        const fields = page.fields.map((item, fieldIndex) => fieldIndex === index ? { ...item, value: event.target.value } : item)
        void updatePage({ ...page, fields })
      }} /><Pencil /></label>)}</div> : <p className="passport-note">Текст не распознан. Снимок уже сохранён — можно повторить OCR или заполнить строки вручную.</p>}
      <label className="raw-text-label"><span>Весь текст построчно</span><textarea value={page.rawText} rows={8} placeholder="Здесь появится весь распознанный текст страницы" onChange={(event) => {
        const rawText = event.target.value
        void updatePage({ ...page, rawText, fields: extractPassportFields(rawText), status: 'ready' })
      }} /></label>
      {page.error && <p className="passport-error">{page.error}</p>}
    </section>
  ) : null

  if (mode === 'menu') {
    return (
      <main className="passport-screen passport-menu-screen animate-in">
        <header className="passport-header passport-menu-header">
          <button className="passport-glass-button" onClick={onBack} aria-label="В Pet Life"><ArrowLeft /></button>
          <div><h1>Мои паспорта</h1><p>{savedCount} из 8 сохранено</p></div>
          <button className="passport-glass-button" onClick={() => setActionsOpen(true)} aria-label="Действия"><Ellipsis /></button>
        </header>

        <div className="passport-eight-selector" aria-label="Восемь слотов паспорта">
          {slots.map((slot) => {
            const record = passports.find((passport) => passport.slot === slot)
            return <button className={slot === activeSlot ? 'is-active' : ''} key={slot} onClick={() => selectSlot(slot)}><strong>{slot}</strong>{record ? <i /> : <Plus />}</button>
          })}
        </div>

        {activeRecord ? (
          <div className="passport-menu-content">
            <section className="passport-identity-card">
              <img src={activeRecord.petPhoto || pet?.image || activeRecord.pages[0]?.image || './assets/pet-life-icon.png'} alt={petName} />
              <div><h2>{petName}</h2><p>{petBreed}{petBirthday ? ` · ${formatAge(petBirthday)}` : ''}</p><strong>{passportNumber}</strong><span><Check /> Оцифрован · {activeRecord.pages.length} {activeRecord.pages.length === 1 ? 'страница' : 'страниц'}</span><button><Pencil /> Изменить</button></div>
            </section>

            <section className="passport-data-card">
              <h2>Данные паспорта</h2>
              <div>{mergedFields.slice(0, 7).map((field) => <label key={field.key}><span>{field.label}</span><input value={field.value} placeholder="Не распознано" onChange={(event) => void updateMergedField(field.key, event.target.value)} /><Pencil /></label>)}</div>
            </section>

            <section className="passport-pages-card">
              <header><h2>Страницы</h2><span>{pageIndex + 1} из {activeRecord.pages.length}</span></header>
              <div className="passport-page-strip">
                <button className="strip-arrow left" disabled={pageIndex === 0} onClick={() => changePage(-1)}><ChevronLeft /></button>
                <div>{activeRecord.pages.map((item, index) => <button className={index === pageIndex ? 'is-active' : ''} key={item.id} onClick={() => setPageIndex(index)}><img src={item.image} alt={`Страница ${index + 1}`} /><span>{index + 1}</span></button>)}</div>
                <button className="strip-arrow right" disabled={pageIndex === activeRecord.pages.length - 1} onClick={() => changePage(1)}><ChevronRight /></button>
              </div>
            </section>

            <button className="passport-primary-action" onClick={() => setMode('viewer')}><BookOpen /> Открыть паспорт</button>
            <button className="passport-secondary-action" onClick={openScanner}><Camera /> Сфоткать ещё страницу</button>
            <small className="passport-device-status"><Cloud /><Check /> Сохранено на этом устройстве</small>
          </div>
        ) : (
          <section className="passport-menu-empty">
            <span><BookOpen /></span><h2>Пустой слот {activeSlot}</h2><p>Сфотографируйте обложку и все страницы. Pet Life сохранит снимки и распознает текст.</p><button className="passport-primary-action" onClick={openScanner}><Camera /> Сфоткать паспорт</button><small><Cloud /> Данные останутся на устройстве</small>
          </section>
        )}

        <Sheet open={actionsOpen} onClose={() => setActionsOpen(false)} title="Паспорт">
          <div className="passport-action-list">
            <button onClick={openScanner}><Camera /> {activeRecord ? 'Добавить страницу' : 'Сфоткать паспорт'}<ChevronRight /></button>
            {activeRecord && <button onClick={() => setMode('viewer')}><BookOpen /> Открыть страницы<ChevronRight /></button>}
            {activeRecord && <button className="danger" onClick={() => void removeActivePassport()}><Trash2 /> Удалить паспорт</button>}
          </div>
        </Sheet>
        {error && <p className="passport-global-error">{error}</p>}
      </main>
    )
  }

  if (mode === 'viewer') {
    return (
      <main className="passport-screen animate-in">
        <header className="passport-header">
          <button className="passport-glass-button" onClick={() => setMode('menu')} aria-label="К паспортам"><ArrowLeft /></button>
          <h1>{petName}</h1>
          <span className="passport-viewer-count">{activeSlot} из 8</span>
        </header>
        {renderPageStage(true)}
        {renderDigitizedPanel()}
        <button className="passport-secondary-action passport-viewer-back" onClick={() => setMode('menu')}><ArrowLeft /> Вернуться в меню</button>
      </main>
    )
  }

  return (
    <main className="passport-screen animate-in">
      <header className="passport-header">
        <button className="passport-glass-button" onClick={() => setMode('menu')} aria-label="К паспортам"><ArrowLeft /></button>
        <h1>Сканер</h1>
        <span className="passport-viewer-count">{activeSlot} из 8</span>
      </header>
      {renderPageStage()}
      {renderDigitizedPanel()}

      <section className="passport-actions">
        <p><ScanLine /> Поместите страницу в рамку</p>
        <div>
          <button className="gallery-button" onClick={() => galleryInput.current?.click()} aria-label="Выбрать из фото"><Images /></button>
          <button className="shutter-button" disabled={busy} onClick={() => cameraInput.current?.click()}><span><Camera /></span><strong>{busy ? 'Распознаём…' : 'Сфоткать'}</strong></button>
          <button className="add-page-button" disabled={busy} onClick={() => cameraInput.current?.click()}><Plus /> Добавить<br />страницу</button>
        </div>
        <small><Cloud /><Check /> Сохранено на этом устройстве</small>
      </section>
      {error && <p className="passport-global-error">{error}</p>}

      <input ref={cameraInput} className="visually-hidden" type="file" accept="image/*" capture="environment" onChange={(event) => void capture(event.target.files?.[0])} />
      <input ref={galleryInput} className="visually-hidden" type="file" accept="image/*" onChange={(event) => void capture(event.target.files?.[0])} />
    </main>
  )
}
