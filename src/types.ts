export type ThemeMode = 'system' | 'light' | 'dark'
export type EventKind = 'feeding' | 'medicine' | 'vet' | 'vaccine' | 'grooming' | 'bath' | 'protection' | 'birthday' | 'other'

export interface Pet {
  id: string
  name: string
  species: string
  breed: string
  sex: 'Самец' | 'Самка' | 'Не указан'
  birthday: string
  weight: number
  height?: number
  color: string
  chipNumber?: string
  passportNumber?: string
  notes?: string
  image: string
  favoriteFood?: string
  favoriteToys?: string
  allergies?: string
  medicines?: string
  activityMinutes?: number
  lastVetVisit?: string
  nextVetVisit?: string
}

export interface PetEvent {
  id: string
  petId: string
  kind: EventKind
  title: string
  detail: string
  date: string
  time: string
  completed: boolean
}

export interface WeightEntry {
  id: string
  petId: string
  date: string
  value: number
}

export interface FeedingEntry {
  id: string
  petId: string
  date: string
  time: string
  foodType: string
  amount: number
  water: number
  treats: string
}

export interface Reminder {
  id: string
  petId: string
  title: string
  date: string
  time: string
  completed: boolean
}

export interface PhotoEntry {
  id: string
  petId: string
  image: string
  caption: string
  album: string
  date: string
}

export interface AppSettings {
  theme: ThemeMode
  accent: string
  notificationsEnabled: boolean
  biometricEnabled: boolean
  onboardingSeen: boolean
}

export interface PetLifeState {
  version: 2
  deviceProfileId: string
  activePetId: string
  pets: Pet[]
  events: PetEvent[]
  weights: WeightEntry[]
  feedings: FeedingEntry[]
  reminders: Reminder[]
  photos: PhotoEntry[]
  settings: AppSettings
}

export interface PassportField {
  key: string
  label: string
  value: string
}

export interface PassportPage {
  id: string
  image: string
  rawText: string
  fields: PassportField[]
  createdAt: string
  status: 'processing' | 'ready' | 'error'
  error?: string
}

export interface PassportRecord {
  slot: number
  title: string
  petId?: string
  petPhoto?: string
  petBreed?: string
  petBirthday?: string
  pages: PassportPage[]
  updatedAt: string
}
