import type { PetLifeState } from '../types'

export const createSeedState = (): PetLifeState => ({
  version: 2,
  deviceProfileId: crypto.randomUUID(),
  activePetId: '',
  pets: [],
  events: [],
  weights: [],
  feedings: [],
  reminders: [],
  photos: [],
  settings: {
    theme: 'light',
    accent: '#087ff5',
    notificationsEnabled: false,
    biometricEnabled: false,
    onboardingSeen: false,
  },
})
