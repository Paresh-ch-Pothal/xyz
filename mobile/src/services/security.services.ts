import { lockPrivateKey, unlockPrivateKey } from '../crypto/keys'
import { normalizeRecoveryCode } from '../crypto/recovery'
import { loadKeys, saveKeys, type StoredKeys } from '../storage/key.storage'
import type { Keys } from './vault.services'

async function loadStored(userId: string): Promise<StoredKeys> {
    const stored = await loadKeys(userId)
    if (!stored) throw new Error('No key found on this phone')
    return stored
}

/** Opens the private key with either the message password or the recovery code. */
export async function openKeysWithSecret(keys: StoredKeys, secret: string): Promise<string> {
    try {
        return await unlockPrivateKey(keys.locked, secret)
    } catch {
        // not the password: try it as a recovery code
    }
    if (keys.recovery) {
        try {
            return await unlockPrivateKey(keys.recovery, normalizeRecoveryCode(secret))
        } catch {
            // not the code either
        }
    }
    throw new Error('Wrong password or recovery code')
}

/** Changes the message password. The keys, vault and friends stay exactly the same. */
export async function changePassword(userId: string, oldPassword: string, newPassword: string) {
    const stored = await loadStored(userId)
    const privateKey = await unlockPrivateKey(stored.locked, oldPassword).catch(() => {
        throw new Error('The old password is wrong')
    })
    await saveKeys(userId, { ...stored, locked: await lockPrivateKey(privateKey, newPassword) })
}

export async function hasRecoveryCode(userId: string) {
    return !!(await loadKeys(userId))?.recovery
}

/** Activates a recovery code. Any older code stops working. */
export async function saveRecoveryCode(userId: string, privateKey: string, code: string) {
    const stored = await loadStored(userId)
    await saveKeys(userId, { ...stored, recovery: await lockPrivateKey(privateKey, normalizeRecoveryCode(code)) })
}

/** Forgot the password but have the recovery code: sets a new password and loses nothing. */
export async function resetPasswordWithCode(userId: string, code: string, newPassword: string): Promise<Keys> {
    const stored = await loadStored(userId)
    if (!stored.recovery) throw new Error('No recovery code was saved on this phone')
    const privateKey = await unlockPrivateKey(stored.recovery, normalizeRecoveryCode(code)).catch(() => {
        throw new Error('The recovery code is wrong')
    })
    await saveKeys(userId, { ...stored, locked: await lockPrivateKey(privateKey, newPassword) })
    return { publicKey: stored.publicKey, privateKey }
}