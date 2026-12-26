// import { reauthenticateWithPopup } from 'firebase/auth'
// import { auth, googleProvider } from '../config/firebase'
// import { lockPrivateKey } from '../crypto/keys'
// import { generateKeys } from '../crypto/message'
// import { run } from '../storage/db'
// import { resetPublicKey } from './user.services'
// import { saveKeys } from '../storage/keys.storage'


// /** Asks Google for a fresh sign-in, so a stolen old session cannot reset your keys. */
// export async function confirmItsYou() {
//     const user = auth.currentUser
//     if (!user) throw new Error('Please sign in again')
//     await reauthenticateWithPopup(user, googleProvider)
//     await user.getIdToken(true) // make sure the new sign-in time is used
// }

// /** Deletes saved messages and the vault key. Without the old key they can never be opened. */
// export async function clearVault(userId: string) {
//     await run('vault', 'readwrite', (s) => s.delete(IDBKeyRange.bound(`${userId}|`, `${userId}|\uffff`)))
//     await run('keys', 'readwrite', (s) => s.delete(`vault:${userId}`))
// }

// /**
//  * Starts over with brand new keys and returns the new private key.
//  * The server is changed first, so if it refuses, nothing on this device is touched.
//  */
// export async function resetKeys(userId: string, newPassword: string): Promise<string> {
//     const pair = await generateKeys()
//     const locked = await lockPrivateKey(pair.privateKey, newPassword)
//     await resetPublicKey(pair.publicKey)
//     await saveKeys(userId, { publicKey: pair.publicKey, locked }) // the new key on this device
//     await clearVault(userId)
//     return pair.privateKey
// }



import { reauthenticateWithPopup } from 'firebase/auth'
import { auth, googleProvider } from '../config/firebase'
import { lockPrivateKey } from '../crypto/keys'
import { generateKeys } from '../crypto/message'
import { run } from '../storage/db'
import { saveKeys } from '../storage/keys.storage'
import { removeArchive, saveArchive } from './archive.services'
import { resetPublicKey } from './user.services'

/** Asks Google for a fresh sign-in, so a stolen old session cannot reset your keys. */
export async function confirmItsYou() {
    const user = auth.currentUser
    if (!user) throw new Error('Please sign in again')
    await reauthenticateWithPopup(user, googleProvider)
    await user.getIdToken(true) // make sure the new sign-in time is used
}

/** Empties the live vault. The old messages stay safe in the archive. */
export async function clearVault(userId: string) {
    await run('vault', 'readwrite', (s) => s.delete(IDBKeyRange.bound(`${userId}|`, `${userId}|\uffff`)))
    await run('keys', 'readwrite', (s) => s.delete(`vault:${userId}`))
}

/**
 * Starts over with brand new keys and returns the new private key.
 * The old messages are kept in a locked archive. If the server refuses, everything is put back as it was.
 */
export async function resetKeys(userId: string, newPassword: string): Promise<string> {
    const pair = await generateKeys()
    const locked = await lockPrivateKey(pair.privateKey, newPassword)

    const archiveId = await saveArchive(userId)
    try {
        await resetPublicKey(pair.publicKey)
    } catch (err) {
        if (archiveId) await removeArchive(archiveId)
        throw err
    }
    await saveKeys(userId, { publicKey: pair.publicKey, locked }) // the new key on this device (no recovery code yet)
    await clearVault(userId)
    return pair.privateKey
}