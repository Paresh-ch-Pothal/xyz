import { lockPrivateKey } from '../crypto/keys'
import { generateKeys } from '../crypto/message'
import { removeItem, removePrefix } from '../storage/db'
import { saveKeys } from '../storage/key.storage'
import { removeArchive, saveArchive } from './archive.services'
import { reauthenticateWithGoogle } from './google'
import { resetPublicKey } from './user.services'
import type { Keys } from './vault.services'

/** Asks Google for a fresh sign-in, so a stolen old session cannot reset your keys. */
export const confirmItsYou = reauthenticateWithGoogle

/** Empties the live vault. The old messages stay safe in the archive. */
export async function clearVault(userId: string) {
    await removePrefix('vault', `${userId}|`)
    await removeItem('keys', `vault:${userId}`)
}

/**
 * Starts over with brand new keys and returns them.
 * The old messages are kept in a locked archive. If the server refuses, everything is put back as it was.
 */
export async function resetKeys(userId: string, newPassword: string): Promise<Keys> {
    const pair = await generateKeys()
    const locked = await lockPrivateKey(pair.privateKey, newPassword)

    const archiveId = await saveArchive(userId)
    try {
        await resetPublicKey(pair.publicKey)
    } catch (err) {
        if (archiveId) await removeArchive(archiveId)
        throw err
    }
    await saveKeys(userId, { publicKey: pair.publicKey, locked }) // the new key on this phone (no recovery code yet)
    await clearVault(userId)
    return pair
}