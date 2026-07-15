import { Bath, CakeSlice, Cross, PawPrint, Pill, Scissors, ShieldCheck, Stethoscope, Syringe } from 'lucide-react'
import type { EventKind } from '../types'

const icons = {
  feeding: PawPrint,
  medicine: Pill,
  vet: Stethoscope,
  vaccine: Syringe,
  grooming: Scissors,
  bath: Bath,
  protection: ShieldCheck,
  birthday: CakeSlice,
  other: Cross,
}

export function EventGlyph({ kind }: { kind: EventKind }) {
  const Icon = icons[kind]
  return <Icon aria-hidden="true" />
}
