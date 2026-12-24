// import { openBackup } from '../crypto/backup'
// import { unlockPrivateKey } from '../crypto/keys'
// import type { Sealed } from '../crypto/vault'
// import { saveContacts } from '../storage/contact.storage'
// import { setJson } from '../storage/db'
// import { saveKeys, type StoredKeys } from '../storage/key.storage'
// import type { Contact } from '../types/contact'

// type BackupData = { vaultKey?: string; contacts: Contact[]; messages: [string, Sealed][] }
// type BackupFile = { type: 'xyz-backup'; keys: StoredKeys; data: Sealed }

// /** Puts a backup file made on the website (or phone) back into this phone. */
// export async function restoreBackup(
//     userId: string,
//     serverKey: string,
//     text: string,
//     passphrase: string,
// ): Promise<StoredKeys> {
//     let file: BackupFile
//     try {
//         file = JSON.parse(text)
//     } catch {
//         throw new Error('This is not an XYZ backup file')
//     }
//     if (file?.type !== 'xyz-backup' || !file.keys?.publicKey) throw new Error('This is not an XYZ backup file')
//     if (file.keys.publicKey !== serverKey) throw new Error('This backup belongs to a different account or key')

//     const privateKey = await unlockPrivateKey(file.keys.locked, passphrase)

//     let data: BackupData
//     try {
//         // Opens only if the private key really matches the public key
//         data = JSON.parse(await openBackup(file.data, serverKey, privateKey))
//     } catch {
//         throw new Error('This backup is damaged or does not match your key')
//     }

//     if (data.vaultKey) await setJson('keys', `vault:${userId}`, data.vaultKey)
//     for (const [id, record] of data.messages) await setJson('vault', id, record)
//     await saveContacts(userId, data.contacts)

//     const keys = { publicKey: serverKey, locked: file.keys.locked }
//     await saveKeys(userId, keys) // saved last, so a failed restore can be tried again
//     return keys
// }



import { lockBackup, openBackup } from '../crypto/backup'
import { unlockPrivateKey } from '../crypto/keys'
import type { Sealed } from '../crypto/vault'
import { loadContacts, saveContacts } from '../storage/contact.storage'
import { getJson, listJson, setJson } from '../storage/db'
import { loadKeys, saveKeys, type StoredKeys } from '../storage/key.storage'
import type { Contact } from '../types/contact'

type BackupData = { vaultKey?: string; contacts: Contact[]; messages: [string, Sealed][] }
type BackupFile = { type: 'xyz-backup'; keys: StoredKeys; data: Sealed }

/** Collects the key, contacts and saved messages into one locked backup text. */
export async function createBackup(userId: string, privateKey: string): Promise<string> {
    const keys = await loadKeys(userId)
    if (!keys) throw new Error('No key found on this phone')

    const records = await listJson<Sealed>('vault', `${userId}|`)
    const data: BackupData = {
        vaultKey: await getJson<string>('keys', `vault:${userId}`),
        contacts: await loadContacts(userId),
        messages: records.map((r) => [r.key, r.value]),
    }
    const file: BackupFile = {
        type: 'xyz-backup',
        keys,
        data: await lockBackup(JSON.stringify(data), keys.publicKey, privateKey),
    }
    return JSON.stringify(file)
}

/** Puts a backup file made on the website (or phone) back into this phone. */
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
    if (file?.type !== 'xyz-backup' || !file.keys?.publicKey) throw new Error('This is not an XYZ backup file')
    if (file.keys.publicKey !== serverKey) throw new Error('This backup belongs to a different account or key')

    const privateKey = await unlockPrivateKey(file.keys.locked, passphrase)

    let data: BackupData
    try {
        // Opens only if the private key really matches the public key
        data = JSON.parse(await openBackup(file.data, serverKey, privateKey))
    } catch {
        throw new Error('This backup is damaged or does not match your key')
    }

    if (data.vaultKey) await setJson('keys', `vault:${userId}`, data.vaultKey)
    for (const [id, record] of data.messages) await setJson('vault', id, record)
    await saveContacts(userId, data.contacts)

    const keys = { publicKey: serverKey, locked: file.keys.locked }
    await saveKeys(userId, keys) // saved last, so a failed restore can be tried again
    return keys
}