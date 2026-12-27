import * as SQLite from 'expo-sqlite'

export type StoreName = 'keys' | 'contacts' | 'vault' | 'auth'

let opening: Promise<SQLite.SQLiteDatabase> | undefined

/** Opens the phone database once and makes sure the table exists. */
function getDb() {
    opening ??= (async () => {
        const db = await SQLite.openDatabaseAsync('xyz.db')
        await db.execAsync(
            'CREATE TABLE IF NOT EXISTS kv (store TEXT NOT NULL, key TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY (store, key))',
        )
        return db
    })().catch((err) => {
        opening = undefined // try again next time
        throw err
    })
    return opening
}

export async function getJson<T>(store: StoreName, key: string): Promise<T | undefined> {
    const db = await getDb()
    const row = await db.getFirstAsync<{ value: string }>(
        'SELECT value FROM kv WHERE store = ? AND key = ?', store, key,
    )
    return row ? (JSON.parse(row.value) as T) : undefined
}

/** Saves a value, replacing any old one. */
export async function setJson(store: StoreName, key: string, value: unknown) {
    const db = await getDb()
    await db.runAsync('INSERT OR REPLACE INTO kv (store, key, value) VALUES (?, ?, ?)', store, key, JSON.stringify(value))
}

/** Saves a value only if the key is new. Returns false if it already existed. */
export async function addJson(store: StoreName, key: string, value: unknown): Promise<boolean> {
    const db = await getDb()
    const result = await db.runAsync('INSERT OR IGNORE INTO kv (store, key, value) VALUES (?, ?, ?)', store, key, JSON.stringify(value))
    return result.changes === 1
}

/** All values whose key starts with the prefix. */
export async function listJson<T>(store: StoreName, prefix: string): Promise<{ key: string; value: T }[]> {
    const db = await getDb()
    const rows = await db.getAllAsync<{ key: string; value: string }>(
        'SELECT key, value FROM kv WHERE store = ? AND key >= ? AND key < ?', store, prefix, `${prefix}\uffff`,
    )
    return rows.map((r) => ({ key: r.key, value: JSON.parse(r.value) as T }))
}

export async function removeItem(store: StoreName, key: string) {
    const db = await getDb()
    await db.runAsync('DELETE FROM kv WHERE store = ? AND key = ?', store, key)
}

export async function removePrefix(store: StoreName, prefix: string) {
    const db = await getDb()
    await db.runAsync('DELETE FROM kv WHERE store = ? AND key >= ? AND key < ?', store, prefix, `${prefix}\uffff`)
}