import type { Message } from '../crypto/message'
import { createVaultKey, openText, openVaultKey, sealText, type Sealed } from '../crypto/vault'
import { addJson, getJson, listJson, removeItem } from '../storage/db'

/** Both keys of the signed-in user, after the message password was entered. */
export type Keys = { publicKey: string; privateKey: string }

const recordId = (userId: string, m: Message) => `${userId}|${m.senderId}|${m.messageId}`

// The vault key locks saved messages. It is itself locked with your own key pair.
async function getVaultKey(userId: string, keys: Keys) {
    const id = `vault:${userId}`
    let locked = await getJson<string>('keys', id)
    if (!locked) {
        await addJson('keys', id, await createVaultKey(keys.publicKey)) // never overwrites
        locked = await getJson<string>('keys', id)
    }
    return openVaultKey(locked!, keys.publicKey, keys.privateKey)
}

export async function saveMessage(userId: string, keys: Keys, message: Message) {
    const key = await getVaultKey(userId, keys)
    const sealed = await sealText(JSON.stringify(message), key)
    // Fails quietly if this message ID is already there, so it is never saved twice
    const added = await addJson('vault', recordId(userId, message), sealed)
    return added ? ('saved' as const) : ('duplicate' as const)
}

export async function listMessages(userId: string, keys: Keys): Promise<Message[]> {
    const key = await getVaultKey(userId, keys)
    const records = await listJson<Sealed>('vault', `${userId}|`)
    const messages = await Promise.all(
        records.map(async (r) => JSON.parse(await openText(r.value, key)) as Message),
    )
    return messages.sort((a, b) => b.sentAt.localeCompare(a.sentAt))
}

export const deleteMessage = (userId: string, message: Message) =>
    removeItem('vault', recordId(userId, message))