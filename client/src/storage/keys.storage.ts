import type { LockedKey } from '../crypto/keys'

// so in the browser indexedDB i am storing the private key so i need to make it secure there for
// i am using a pass phrase (typically a pin) such that after i typed the pass phrase then only the private key which is stored in the browser and locked will be open and can be used to encrypt the message....
// otherwise any one can use the private key in the browser and can decode and misuse it.
// export type StoredKeys = { publicKey: string; locked: LockedKey }

// async function run<T>(mode: IDBTransactionMode, action: (s: IDBObjectStore) => IDBRequest) {
//     const db = await new Promise<IDBDatabase>((resolve, reject) => {
//         const open = indexedDB.open('xyz', 1)
//         open.onupgradeneeded = () => open.result.createObjectStore('keys')
//         open.onsuccess = () => resolve(open.result)
//         open.onerror = () => reject(open.error)
//     })
//     return new Promise<T>((resolve, reject) => {
//         const tx = db.transaction('keys', mode)
//         const request = action(tx.objectStore('keys'))
//         tx.oncomplete = () => resolve(request.result as T)
//         tx.onabort = () => reject(tx.error)
//     }).finally(() => db.close())
// }

// export const loadKeys = (uid: string) =>
//     run<StoredKeys | undefined>('readonly', (s) => s.get(uid))

// export const saveKeys = (uid: string, keys: StoredKeys) =>
//     run('readwrite', (s) => s.put(keys, uid))


import { run } from './db'

export type StoredKeys = { publicKey: string; locked: LockedKey; recovery?: LockedKey }

export const loadKeys = (uid: string) =>
    run<StoredKeys | undefined>('keys', 'readonly', (s) => s.get(uid))

export const saveKeys = (uid: string, keys: StoredKeys) =>
    run('keys', 'readwrite', (s) => s.put(keys, uid))