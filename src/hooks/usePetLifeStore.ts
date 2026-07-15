import { useCallback, useEffect, useMemo, useState } from 'react'
import { createSeedState } from '../data/seed'
import type { FeedingEntry, Pet, PetEvent, PetLifeState, PhotoEntry, Reminder, ThemeMode, WeightEntry } from '../types'

const STORAGE_KEY = 'pet-life:state:v2'

const loadState = (): PetLifeState => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return createSeedState()
    const parsed = JSON.parse(stored) as Partial<PetLifeState>
    if (parsed.version !== 2 || !Array.isArray(parsed.pets)) return createSeedState()
    return { ...parsed, photos: Array.isArray(parsed.photos) ? parsed.photos : [] } as PetLifeState
  } catch {
    return createSeedState()
  }
}

export const usePetLifeStore = () => {
  const [state, setState] = useState<PetLifeState>(loadState)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--accent', state.settings.accent)
    root.dataset.theme = state.settings.theme
    const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    themeColor?.setAttribute('content', state.settings.theme === 'dark' ? '#07101b' : '#ffffff')
  }, [state.settings.accent, state.settings.theme])

  const activePet = useMemo(
    () => state.pets.find((pet) => pet.id === state.activePetId) ?? state.pets[0],
    [state.activePetId, state.pets],
  )

  const update = useCallback((recipe: (current: PetLifeState) => PetLifeState) => {
    setState((current) => recipe(current))
  }, [])

  const setActivePet = useCallback((petId: string) => update((current) => ({ ...current, activePetId: petId })), [update])

  const addPet = useCallback(
    (pet: Omit<Pet, 'id'>) => {
      const created = { ...pet, id: crypto.randomUUID() }
      update((current) => ({ ...current, activePetId: created.id, pets: [...current.pets, created] }))
      return created
    },
    [update],
  )

  const updatePet = useCallback(
    (petId: string, patch: Partial<Pet>) =>
      update((current) => ({
        ...current,
        pets: current.pets.map((pet) => (pet.id === petId ? { ...pet, ...patch } : pet)),
      })),
    [update],
  )

  const toggleEvent = useCallback(
    (eventId: string) =>
      update((current) => ({
        ...current,
        events: current.events.map((event) => (event.id === eventId ? { ...event, completed: !event.completed } : event)),
      })),
    [update],
  )

  const addEvent = useCallback(
    (event: Omit<PetEvent, 'id' | 'completed'>) =>
      update((current) => ({
        ...current,
        events: [...current.events, { ...event, id: crypto.randomUUID(), completed: false }],
      })),
    [update],
  )

  const addWeight = useCallback(
    (entry: Omit<WeightEntry, 'id'>) =>
      update((current) => ({
        ...current,
        pets: current.pets.map((pet) => (pet.id === entry.petId ? { ...pet, weight: entry.value } : pet)),
        weights: [...current.weights, { ...entry, id: crypto.randomUUID() }],
      })),
    [update],
  )

  const addFeeding = useCallback(
    (entry: Omit<FeedingEntry, 'id'>) =>
      update((current) => ({ ...current, feedings: [...current.feedings, { ...entry, id: crypto.randomUUID() }] })),
    [update],
  )

  const addReminder = useCallback(
    (entry: Omit<Reminder, 'id' | 'completed'>) =>
      update((current) => ({
        ...current,
        reminders: [...current.reminders, { ...entry, id: crypto.randomUUID(), completed: false }],
      })),
    [update],
  )

  const addPhoto = useCallback(
    (entry: Omit<PhotoEntry, 'id'>) =>
      update((current) => ({
        ...current,
        photos: [...current.photos, { ...entry, id: crypto.randomUUID() }],
      })),
    [update],
  )

  const setTheme = useCallback(
    (theme: ThemeMode) => update((current) => ({ ...current, settings: { ...current.settings, theme } })),
    [update],
  )

  const setAccent = useCallback(
    (accent: string) => update((current) => ({ ...current, settings: { ...current.settings, accent } })),
    [update],
  )

  const updateSettings = useCallback(
    (patch: Partial<PetLifeState['settings']>) =>
      update((current) => ({ ...current, settings: { ...current.settings, ...patch } })),
    [update],
  )

  const reset = useCallback(() => setState(createSeedState()), [])

  return {
    state,
    activePet,
    setActivePet,
    addPet,
    updatePet,
    toggleEvent,
    addEvent,
    addWeight,
    addFeeding,
    addReminder,
    addPhoto,
    setTheme,
    setAccent,
    updateSettings,
    reset,
  }
}

export type PetLifeStore = ReturnType<typeof usePetLifeStore>
