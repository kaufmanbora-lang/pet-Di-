export const formatLongDate = (date = new Date()) => {
  const value = new Intl.DateTimeFormat('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date)
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export const formatShortDate = (iso?: string) => {
  if (!iso) return 'Не указано'
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${iso}T12:00:00`))
}

export const formatAge = (birthday: string) => {
  const normalized = /^\d{2}\.\d{2}\.\d{4}$/.test(birthday)
    ? birthday.split('.').reverse().join('-')
    : birthday
  const birth = new Date(`${normalized}T12:00:00`)
  if (Number.isNaN(birth.getTime())) return 'возраст не указан'
  const now = new Date()
  let years = now.getFullYear() - birth.getFullYear()
  const beforeBirthday = now.getMonth() < birth.getMonth() || (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate())
  if (beforeBirthday) years -= 1
  const mod100 = years % 100
  const mod10 = years % 10
  const word = mod100 >= 11 && mod100 <= 14 ? 'лет' : mod10 === 1 ? 'год' : mod10 >= 2 && mod10 <= 4 ? 'года' : 'лет'
  return `${years} ${word}`
}

export const todayISO = () => new Date().toLocaleDateString('sv-SE')

export const numberWithComma = (value: number, digits = 1) => value.toLocaleString('ru-RU', { maximumFractionDigits: digits, minimumFractionDigits: digits })
