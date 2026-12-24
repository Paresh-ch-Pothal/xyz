import * as sodium from 'react-native-libsodium'
import type { Sealed } from './vault'

export async function lockBackup(text: string, publicKey: string, privateKey: string): Promise<Sealed> {
    await sodium.ready
    const nonce = sodium.randombytes_buf(sodium.crypto_box_NONCEBYTES)
    const cipher = sodium.crypto_box_easy(
        text,
        nonce,
        sodium.from_base64(publicKey),
        sodium.from_base64(privateKey),
    )
    return { nonce: sodium.to_base64(nonce), cipher: sodium.to_base64(cipher) }
}

export async function openBackup(sealed: Sealed, publicKey: string, privateKey: string) {
    await sodium.ready
    return sodium.to_string(
        sodium.crypto_box_open_easy(
            sodium.from_base64(sealed.cipher),
            sodium.from_base64(sealed.nonce),
            sodium.from_base64(publicKey),
            sodium.from_base64(privateKey),
        ),
    )
}