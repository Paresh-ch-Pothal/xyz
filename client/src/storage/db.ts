export type StoreName = 'keys' | 'contacts' | 'vault'
const STORES: StoreName[] = ['keys', 'contacts', 'vault']

export async function run<T>(
    store: StoreName,
    mode: IDBTransactionMode,
    action: (s: IDBObjectStore) => IDBRequest,
) {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const open = indexedDB.open('xyz', 3) // version 3 adds the vault
        open.onupgradeneeded = () => {
            for (const name of STORES) {
                if (!open.result.objectStoreNames.contains(name)) open.result.createObjectStore(name)
            }
        }
        open.onsuccess = () => resolve(open.result)
        open.onerror = () => reject(open.error)
    })
    return new Promise<T>((resolve, reject) => {
        const tx = db.transaction(store, mode)
        const request = action(tx.objectStore(store))
        tx.oncomplete = () => resolve(request.result as T)
        tx.onabort = () => reject(tx.error)
    }).finally(() => db.close())
}