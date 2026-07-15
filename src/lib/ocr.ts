import type { PassportField } from '../types'

let progressListener: ((progress: number) => void) | null = null
let workerPromise: Promise<import('tesseract.js').Worker> | null = null

const getWorker = async () => {
  if (!workerPromise) {
    workerPromise = import('tesseract.js').then(({ createWorker }) =>
      createWorker(['rus', 'eng'], 1, {
        logger: (message) => {
          if (message.status === 'recognizing text' && typeof message.progress === 'number') {
            progressListener?.(message.progress)
          }
        },
      }),
    )
  }
  return workerPromise
}

const cleanValue = (value: string) => value.replace(/^[\s:—–.№\d)]+/, '').replace(/\s{2,}/g, ' ').trim()

const definitions = [
  { key: 'name', label: 'Кличка', pattern: /кличк(?:а|и)(?:\s+животного)?/i },
  { key: 'species', label: 'Вид', pattern: /вид(?:\s+животного)?/i },
  { key: 'breed', label: 'Порода', pattern: /пород[аы]/i },
  { key: 'sex', label: 'Пол', pattern: /\bпол\b/i },
  { key: 'birthday', label: 'Дата рождения', pattern: /дата\s+рождения/i },
  { key: 'color', label: 'Окрас', pattern: /окрас/i },
  { key: 'marks', label: 'Особые приметы', pattern: /особые\s+приметы/i },
  { key: 'chip', label: 'Номер микрочипа', pattern: /(?:номер|№)?\s*микрочипа/i },
  { key: 'passport', label: '№ паспорта', pattern: /(?:№|номер)\s*паспорта/i },
  { key: 'owner', label: 'Владелец', pattern: /(?:фио\s+)?владельц[аы]?/i },
  { key: 'address', label: 'Адрес', pattern: /\bадрес\b/i },
  { key: 'phone', label: 'Телефон', pattern: /телефон/i },
]

export const extractPassportFields = (text: string): PassportField[] => {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  return definitions.map((definition) => {
    const index = lines.findIndex((line) => definition.pattern.test(line))
    if (index < 0) return { key: definition.key, label: definition.label, value: '' }

    const sameLine = cleanValue(lines[index].replace(definition.pattern, ''))
    const nextLine = lines[index + 1] ? cleanValue(lines[index + 1]) : ''
    return {
      key: definition.key,
      label: definition.label,
      value: sameLine || nextLine,
    }
  })
}

export const recognizePassport = async (image: string, onProgress: (progress: number) => void) => {
  progressListener = onProgress
  const worker = await getWorker()
  const result = await worker.recognize(image, {}, { text: true, blocks: true })
  progressListener = null
  return {
    text: result.data.text.trim(),
    fields: extractPassportFields(result.data.text),
  }
}
