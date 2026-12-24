import { lockPrivateKey, unlockPrivateKey } from './crypto/keys'
import { decryptMessage, encryptMessage, generateKeys } from './crypto/message'
import { safetyNumber } from './crypto/safety'
import { deleteMessage, listMessages, saveMessage } from './services/vault.services'
import { loadContacts, saveContacts } from './storage/contact.storage'

type Log = (line: string) => void
const check = (log: Log, ok: boolean, good: string, bad: string) => log(ok ? `✅ ${good}` : `❌ ${bad}`)

export async function runCryptoTest(log: Log) {
    const rahul = await generateKeys()
    const amit = await generateKeys()
    log('✅ Keys created')

    const encoded = await encryptMessage({
        text: 'hello world',
        senderId: 'rahul',
        recipientId: 'amit',
        senderPrivateKey: rahul.privateKey,
        recipientPublicKey: amit.publicKey,
    })
    const message = await decryptMessage({
        encoded,
        myId: 'amit',
        myPrivateKey: amit.privateKey,
        getPublicKey: async () => rahul.publicKey,
    })
    check(log, message.text === 'hello world', 'Encrypt and decrypt work', 'Wrong text')

    const started = Date.now()
    const locked = await lockPrivateKey(amit.privateKey, 'a long test password')
    const back = await unlockPrivateKey(locked, 'a long test password')
    check(log, back === amit.privateKey, `Password lock works (${Date.now() - started} ms)`, 'Password lock failed')

    const same = (await safetyNumber(rahul.publicKey, amit.publicKey))
        === (await safetyNumber(amit.publicKey, rahul.publicKey))
    check(log, same, 'Safety number matches both ways', 'Safety number differs')
}

export async function runStorageTest(log: Log) {
    const user = `test-${Date.now()}` // a fresh test user every time
    const pair = await generateKeys()

    await saveContacts(user, [{ username: 'rahul', publicKey: pair.publicKey }])
    const contacts = await loadContacts(user)
    check(log, contacts.length === 1 && contacts[0].username === 'rahul', 'Contacts saved and loaded', 'Contacts failed')

    const message = {
        messageId: 'm1', senderId: 'rahul', recipientId: 'amit', text: 'hello', sentAt: new Date().toISOString(),
    }
    const first = await saveMessage(user, pair, message)
    const second = await saveMessage(user, pair, message)
    check(log, first === 'saved' && second === 'duplicate', 'Same message is saved only once', `Duplicate check failed (${first}, ${second})`)

    const list = await listMessages(user, pair)
    check(log, list.length === 1 && list[0].text === 'hello', 'Vault opens and shows the message', 'Vault read failed')

    await deleteMessage(user, message)
    check(log, (await listMessages(user, pair)).length === 0, 'Message deleted', 'Delete failed')
}