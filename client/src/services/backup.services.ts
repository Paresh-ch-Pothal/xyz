import { lockBackup, openBackup } from '../crypto/backup'
import { publicKeyFrom } from '../crypto/safety'
import type { Sealed } from '../crypto/vault'
import { loadContacts, saveContacts } from '../storage/contact.storage'
import { run } from '../storage/db'
import { loadKeys, saveKeys, type StoredKeys } from '../storage/keys.storage'
import type { Contact } from '../types/contact'
import { openKeysWithSecret } from './security.services'

type BackupData = { vaultKey?: string; contacts: Contact[]; messages: [string, Sealed][] }
type BackupFile = { type: 'xyz-backup'; keys: StoredKeys; data: Sealed }

export async function createBackup(userId: string, privateKey: string): Promise<string> {
    const keys = await loadKeys(userId)
    if (!keys) throw new Error('No key found in this browser')

    const range = IDBKeyRange.bound(`${userId}|`, `${userId}|\uffff`)
    const ids = await run<string[]>('vault', 'readonly', (s) => s.getAllKeys(range))
    const records = await run<Sealed[]>('vault', 'readonly', (s) => s.getAll(range))
    const data: BackupData = {
        vaultKey: await run<string | undefined>('keys', 'readonly', (s) => s.get(`vault:${userId}`)),
        contacts: await loadContacts(userId),
        messages: ids.map((id, i) => [id, records[i]]),
    }
    const file: BackupFile = {
        type: 'xyz-backup',
        keys,
        data: await lockBackup(JSON.stringify(data), keys.publicKey, privateKey),
    }
    return JSON.stringify(file)
}

export async function restoreBackup(
    userId: string,
    serverKey: string,
    text: string,
    passphrase: string,
): Promise<StoredKeys> {
    let file: BackupFile
    try {
        file = JSON.parse(text)
    } catch {
        throw new Error('This is not an XYZ backup file')
    }
    if (file?.type !== 'xyz-backup') throw new Error('This is not an XYZ backup file')

    const privateKey = await openKeysWithSecret(file.keys, passphrase)
    if ((await publicKeyFrom(privateKey)) !== serverKey) {
        throw new Error('This backup belongs to a different account or key')
    }
    const data: BackupData = JSON.parse(await openBackup(file.data, serverKey, privateKey))

    if (data.vaultKey) {
        await run('keys', 'readwrite', (s) => s.put(data.vaultKey, `vault:${userId}`))
    }
    for (const [id, record] of data.messages) {
        await run('vault', 'readwrite', (s) => s.put(record, id))
    }
    await saveContacts(userId, data.contacts)

    const keys: StoredKeys = { ...file.keys, publicKey: serverKey } // keeps the recovery code lock too
    await saveKeys(userId, keys) // saved last, so a failed restore can be tried again
    return keys
}