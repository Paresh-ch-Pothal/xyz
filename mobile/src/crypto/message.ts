import * as sodium from 'react-native-libsodium'

const PREFIX = 'XYZ1.'
const ACCEPTED = [PREFIX, 'WK1.']
const B64 = () => sodium.base64_variants.URLSAFE_NO_PADDING

export type KeyPair = { publicKey: string; privateKey: string }
export type Message = {
    messageId: string
    senderId: string
    recipientId: string
    text: string
    sentAt: string
}

export async function generateKeys(): Promise<KeyPair> {
    await sodium.ready
    const pair = sodium.crypto_box_keypair()
    return {
        publicKey: sodium.to_base64(pair.publicKey, B64()),
        privateKey: sodium.to_base64(pair.privateKey, B64()),
    }
}

export async function encryptMessage(input: {
    text: string
    senderId: string
    recipientId: string
    senderPrivateKey: string
    recipientPublicKey: string
}): Promise<string> {
    await sodium.ready
    const { senderId, recipientId } = input
    const message: Message = {
        messageId: sodium.to_hex(sodium.randombytes_buf(16)),
        senderId,
        recipientId,
        text: input.text,
        sentAt: new Date().toISOString(),
    }
    const nonce = sodium.randombytes_buf(sodium.crypto_box_NONCEBYTES)
    const cipher = sodium.crypto_box_easy(
        JSON.stringify(message),
        nonce,
        sodium.from_base64(input.recipientPublicKey, B64()),
        sodium.from_base64(input.senderPrivateKey, B64()),
    )
    const envelope = {
        senderId,
        recipientId,
        nonce: sodium.to_base64(nonce, B64()),
        cipher: sodium.to_base64(cipher, B64()),
    }
    return PREFIX + sodium.to_base64(JSON.stringify(envelope), B64())
}

export async function decryptMessage(input: {
    encoded: string
    myId: string
    myPrivateKey: string
    getPublicKey: (senderId: string) => Promise<string | undefined>
}): Promise<Message> {
    await sodium.ready
    const encoded = input.encoded.trim()
    const prefix = ACCEPTED.find((p) => encoded.startsWith(p))
    if (!prefix) throw new Error('This is not a WrapKey message')

    const envelope = JSON.parse(
        sodium.to_string(sodium.from_base64(encoded.slice(prefix.length), B64())),
    )
    if (envelope.recipientId !== input.myId) throw new Error('This message is not for you')

    const senderKey = await input.getPublicKey(envelope.senderId)
    if (!senderKey) throw new Error('Unknown sender')

    const plain = sodium.crypto_box_open_easy(
        sodium.from_base64(envelope.cipher, B64()),
        sodium.from_base64(envelope.nonce, B64()),
        sodium.from_base64(senderKey, B64()),
        sodium.from_base64(input.myPrivateKey, B64()),
    )
    const message: Message = JSON.parse(sodium.to_string(plain))
    if (message.senderId !== envelope.senderId || message.recipientId !== input.myId) {
        throw new Error('Message details do not match')
    }
    return message
}