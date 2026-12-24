import * as sodium from 'react-native-libsodium'

export type LockedKey = { salt: string; nonce: string; cipher: string }

// Turns a passphrase into a strong key. It is slow on purpose, to resist guessing.
async function deriveKey(passphrase: string, salt: Uint8Array) {
    await sodium.ready
    return sodium.crypto_pwhash(
        sodium.crypto_secretbox_KEYBYTES,
        passphrase,
        salt,
        sodium.crypto_pwhash_OPSLIMIT_INTERACTIVE,
        sodium.crypto_pwhash_MEMLIMIT_INTERACTIVE,
        sodium.crypto_pwhash_ALG_DEFAULT,
    )
}

export async function lockPrivateKey(privateKey: string, passphrase: string): Promise<LockedKey> {
    await sodium.ready
    const salt = sodium.randombytes_buf(sodium.crypto_pwhash_SALTBYTES)
    const nonce = sodium.randombytes_buf(sodium.crypto_secretbox_NONCEBYTES)
    const key = await deriveKey(passphrase, salt)
    const cipher = sodium.crypto_secretbox_easy(privateKey, nonce, key)
    return {
        salt: sodium.to_base64(salt),
        nonce: sodium.to_base64(nonce),
        cipher: sodium.to_base64(cipher),
    }
}

export async function unlockPrivateKey(locked: LockedKey, passphrase: string): Promise<string> {
    await sodium.ready
    const key = await deriveKey(passphrase, sodium.from_base64(locked.salt))
    try {
        const plain = sodium.crypto_secretbox_open_easy(
            sodium.from_base64(locked.cipher),
            sodium.from_base64(locked.nonce),
            key,
        )
        return sodium.to_string(plain)
    } catch {
        throw new Error('Wrong passphrase')
    }
}