import type { Message } from '../crypto/message'
import { publicKeyFrom } from '../crypto/safety'
import { createVaultKey, openText, openVaultKey, sealText, type Sealed } from '../crypto/vault'
import { run } from '../storage/db'

const recordId = (userId: string, m: Message) => `${userId}|${m.senderId}|${m.messageId}`
const isDuplicate = (err: unknown) => (err as DOMException | null)?.name === 'ConstraintError'

async function getVaultKey(userId: string, privateKey: string) {
    const id = `vault:${userId}`
    const publicKey = await publicKeyFrom(privateKey)
    const load = () => run<string | undefined>('keys', 'readonly', (s) => s.get(id))

    let locked = await load()
    if (!locked) {
        const created = await createVaultKey(publicKey)
        try {
            await run('keys', 'readwrite', (s) => s.add(created, id)) // never overwrites
        } catch (err) {
            if (!isDuplicate(err)) throw err
        }
        locked = await load()
    }
    return openVaultKey(locked!, publicKey, privateKey)
}

export async function saveMessage(userId: string, privateKey: string, message: Message) {
    const key = await getVaultKey(userId, privateKey)
    const sealed = await sealText(JSON.stringify(message), key)
    try {
        // add() fails if this message ID is already there, so it is never saved twice
        await run('vault', 'readwrite', (s) => s.add(sealed, recordId(userId, message)))
        return 'saved' as const
    } catch (err) {
        if (isDuplicate(err)) return 'duplicate' as const
        throw err
    }
}

export async function listMessages(userId: string, privateKey: string): Promise<Message[]> {
    const key = await getVaultKey(userId, privateKey)
    const range = IDBKeyRange.bound(`${userId}|`, `${userId}|\uffff`)
    const records = await run<Sealed[]>('vault', 'readonly', (s) => s.getAll(range))
    const messages = await Promise.all(
        records.map(async (r) => JSON.parse(await openText(r, key)) as Message),
    )
    return messages.sort((a, b) => b.sentAt.localeCompare(a.sentAt))
}

export const deleteMessage = (userId: string, message: Message) =>
    run('vault', 'readwrite', (s) => s.delete(recordId(userId, message)))