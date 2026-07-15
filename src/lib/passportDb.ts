import type { PassportRecord } from '../types'

const DB_NAME = 'pet-life-private-data'
const DB_VERSION = 1
const STORE = 'passports'

const openDatabase = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(STORE)) {
        database.createObjectStore(STORE, { keyPath: 'slot' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })

const run = async <T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>) => {
  const database = await openDatabase()
  return new Promise<T>((resolve, reject) => {
    const transaction = database.transaction(STORE, mode)
    const request = action(transaction.objectStore(STORE))
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
    transaction.oncomplete = () => database.close()
    transaction.onerror = () => reject(transaction.error)
  })
}

export const getPassports = () => run<PassportRecord[]>('readonly', (store) => store.getAll())
export const savePassport = (passport: PassportRecord) => run<IDBValidKey>('readwrite', (store) => store.put(passport))
export const deletePassport = (slot: number) => run<undefined>('readwrite', (store) => store.delete(slot))
