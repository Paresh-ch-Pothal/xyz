import type { Message } from '../crypto/message'
import { openText, openVaultKey, type Sealed } from '../crypto/vault'
import { getJson, listJson, removeItem, setJson } from '../storage/db'
import { loadKeys, type StoredKeys } from '../storage/key.storage'
import { openKeysWithSecret } from './security.services'
import { saveMessage, type Keys } from './vault.services'

/** The old vault, kept locked with the old keys after starting over. */
type Archive = { createdAt: string; keys: StoredKeys; vaultKey: string; messages: [string, Sealed][] }
export type ArchiveInfo = { id: string; createdAt: string; count: number }

const prefix = (userId: string) => `archive:${userId}:`

/** Copies the current vault into an archive. Returns its id, or nothing if there was nothing to keep. */
export async function saveArchive(userId: string): Promise<string | undefined> {
    const keys = await loadKeys(userId)
    const vaultKey = await getJson<string>('keys', `vault:${userId}`)
    const records = await listJson<Sealed>('vault', `${userId}|`)
    if (!keys || !vaultKey || records.length === 0) return undefined

    const id = `${prefix(userId)}${Date.now()}`
    const archive: Archive = {
        createdAt: new Date().toISOString(),
        keys,
        vaultKey,
        messages: records.map((r) => [r.key, r.value]),
    }
    await setJson('keys', id, archive)
    return id
}

export const removeArchive = (id: string) => removeItem('keys', id)

export async function listArchives(userId: string): Promise<ArchiveInfo[]> {
    const items = await listJson<Archive>('keys', prefix(userId))
    return items
        .map((i) => ({ id: i.key, createdAt: i.value.createdAt, count: i.value.messages.length }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/**
 * Opens an archive with the OLD password or OLD recovery code and copies its messages
 * into the current vault. Returns how many messages were brought back.
 */
export async function importArchive(userId: string, id: string, oldSecret: string, current: Keys): Promise<number> {
    const archive = await getJson<Archive>('keys', id)
    if (!archive) throw new Error('This archive no longer exists')

    const oldPrivateKey = await openKeysWithSecret(archive.keys, oldSecret)
    const vaultKey = await openVaultKey(archive.vaultKey, archive.keys.publicKey, oldPrivateKey)
    for (const [, record] of archive.messages) {
        const message = JSON.parse(await openText(record, vaultKey)) as Message
        await saveMessage(userId, current, message)
    }
    await removeArchive(id)
    return archive.messages.length
}