import * as sodium from 'react-native-libsodium'

export type Sealed = { nonce: string; cipher: string }

export async function createVaultKey(publicKey: string): Promise<string> {
    await sodium.ready
    const vaultKey = sodium.crypto_secretbox_keygen()
    return sodium.to_base64(sodium.crypto_box_seal(vaultKey, sodium.from_base64(publicKey)))
}

export async function openVaultKey(locked: string, publicKey: string, privateKey: string) {
    await sodium.ready
    return sodium.crypto_box_seal_open(
        sodium.from_base64(locked),
        sodium.from_base64(publicKey),
        sodium.from_base64(privateKey),
    )
}

export async function sealText(text: string, key: Uint8Array): Promise<Sealed> {
    await sodium.ready
    const nonce = sodium.randombytes_buf(sodium.crypto_secretbox_NONCEBYTES)
    const cipher = sodium.crypto_secretbox_easy(text, nonce, key)
    return { nonce: sodium.to_base64(nonce), cipher: sodium.to_base64(cipher) }
}

export async function openText(sealed: Sealed, key: Uint8Array): Promise<string> {
    await sodium.ready
    return sodium.to_string(
        sodium.crypto_secretbox_open_easy(
            sodium.from_base64(sealed.cipher),
            sodium.from_base64(sealed.nonce),
            key,
        ),
    )
}