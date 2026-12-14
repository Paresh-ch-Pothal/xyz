import sodium from 'libsodium-wrappers-sumo'
import { describe, expect, it } from 'vitest'
import { decryptMessage, encryptMessage, generateKeys } from './message'

// Changes one field on the outside of a message, like an attacker would
function tamper(encoded: string, field: string, value: string) {
    const data = JSON.parse(sodium.to_string(sodium.from_base64(encoded.slice(5))))
    data[field] = value
    return 'XYZ1.' + sodium.to_base64(JSON.stringify(data))
}

async function setup() {
    const rahul = await generateKeys()
    const amit = await generateKeys()
    const vikas = await generateKeys()
    const keys: Record<string, string> = { rahul: rahul.publicKey, vikas: vikas.publicKey }
    const encoded = await encryptMessage({
        text: 'hello world',
        senderId: 'rahul',
        recipientId: 'amit',
        senderPrivateKey: rahul.privateKey,
        recipientPublicKey: amit.publicKey,
    })
    const open = (value: string, privateKey = amit.privateKey) =>
        decryptMessage({
            encoded: value,
            myId: 'amit',
            myPrivateKey: privateKey,
            getPublicKey: async (id) => keys[id],
        })
    return { encoded, open, vikas }
}

describe('XYZ encryption', () => {
    it('lets Amit read the message', async () => {
        const { encoded, open } = await setup()
        expect(encoded).not.toContain('hello world')
        expect((await open(encoded)).text).toBe('hello world')
    })

    it('rejects changed text', async () => {
        const { encoded, open } = await setup()
        await expect(open(tamper(encoded, 'cipher', 'A'.repeat(100)))).rejects.toThrow()
    })

    it('rejects the wrong private key', async () => {
        const { encoded, open, vikas } = await setup()
        await expect(open(encoded, vikas.privateKey)).rejects.toThrow()
    })

    it('rejects a fake sender name', async () => {
        const { encoded, open } = await setup()
        await expect(open(tamper(encoded, 'senderId', 'vikas'))).rejects.toThrow()
    })
})