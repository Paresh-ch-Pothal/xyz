import type { Message } from '../crypto/message'
import { openText, openVaultKey, type Sealed } from '../crypto/vault'
import { run } from '../storage/db'
import { loadKeys, type StoredKeys } from '../storage/keys.storage'
import { openKeysWithSecret } from './security.services'
import { saveMessage } from './vault.services'

/** The old vault, kept locked with the old keys after starting over. */
type Archive = { createdAt: string; keys: StoredKeys; vaultKey: string; messages: [string, Sealed][] }
export type ArchiveInfo = { id: string; createdAt: string; count: number }

const prefix = (userId: string) => `archive:${userId}:`
const range = (userId: string) => IDBKeyRange.bound(prefix(userId), `${prefix(userId)}\uffff`)

/** Copies the current vault into an archive. Returns its id, or nothing if there was nothing to keep. */
export async function saveArchive(userId: string): Promise<string | undefined> {
    const keys = await loadKeys(userId)
    const vaultKey = await run<string | undefined>('keys', 'readonly', (s) => s.get(`vault:${userId}`))
    const vaultRange = IDBKeyRange.bound(`${userId}|`, `${userId}|\uffff`)
    const ids = await run<IDBValidKey[]>('vault', 'readonly', (s) => s.getAllKeys(vaultRange))
    const records = await run<Sealed[]>('vault', 'readonly', (s) => s.getAll(vaultRange))
    if (!keys || !vaultKey || ids.length === 0) return undefined

    const id = `${prefix(userId)}${Date.now()}`
    const archive: Archive = {
        createdAt: new Date().toISOString(),
        keys,
        vaultKey,
        messages: ids.map((key, i) => [String(key), records[i]]),
    }
    await run('keys', 'readwrite', (s) => s.put(archive, id))
    return id
}

export const removeArchive = (id: string) => run('keys', 'readwrite', (s) => s.delete(id))

export async function listArchives(userId: string): Promise<ArchiveInfo[]> {
    const ids = await run<IDBValidKey[]>('keys', 'readonly', (s) => s.getAllKeys(range(userId)))
    const items = await run<Archive[]>('keys', 'readonly', (s) => s.getAll(range(userId)))
    return ids
        .map((id, i) => ({ id: String(id), createdAt: items[i].createdAt, count: items[i].messages.length }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/**
 * Opens an archive with the OLD password or OLD recovery code and copies its messages
 * into the current vault. Returns how many messages were brought back.
 */
export async function importArchive(
    userId: string,
    id: string,
    oldSecret: string,
    currentPrivateKey: string,
): Promise<number> {
    const archive = await run<Archive | undefined>('keys', 'readonly', (s) => s.get(id))
    if (!archive) throw new Error('This archive no longer exists')

    const oldPrivateKey = await openKeysWithSecret(archive.keys, oldSecret)
    const vaultKey = await openVaultKey(archive.vaultKey, archive.keys.publicKey, oldPrivateKey)
    for (const [, record] of archive.messages) {
        const message = JSON.parse(await openText(record, vaultKey)) as Message
        await saveMessage(userId, currentPrivateKey, message)
    }
    await removeArchive(id)
    return archive.messages.length
}