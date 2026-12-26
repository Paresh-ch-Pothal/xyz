
import { beforeEach, expect, it, vi } from 'vitest'
import { lockPrivateKey, unlockPrivateKey } from '../crypto/keys'
import { generateKeys } from '../crypto/message'
import { publicKeyFrom } from '../crypto/safety'
import { loadContacts, saveContacts } from '../storage/contact.storage'
import { resetPublicKey } from './user.services'
import { loadKeys, saveKeys } from '../storage/keys.storage'
import { listMessages, saveMessage } from './vault.services'
import { resetKeys } from './reset.services'


vi.mock('../config/firebase', () => ({ auth: {}, googleProvider: {} }))
vi.mock('./user.service', () => ({ resetPublicKey: vi.fn(async () => ({})) }))

const message = { messageId: 'm1', senderId: 'rahul', recipientId: 'amit', text: 'old secret', sentAt: new Date().toISOString() }
let oldKeys: Awaited<ReturnType<typeof generateKeys>>

beforeEach(async () => {
    indexedDB.deleteDatabase('xyz')
    vi.mocked(resetPublicKey).mockReset().mockResolvedValue({} as never)
    oldKeys = await generateKeys()
    await saveKeys('u1', { publicKey: oldKeys.publicKey, locked: await lockPrivateKey(oldKeys.privateKey, 'the old password') })
    await saveContacts('u1', [{ username: 'rahul', publicKey: 'abc' }])
    await saveMessage('u1', oldKeys.privateKey, message)
})

it('gives new keys, keeps contacts, and clears the old vault', async () => {
    const privateKey = await resetKeys('u1', 'my brand new password')

    const sentToServer = vi.mocked(resetPublicKey).mock.calls[0][0]
    expect(sentToServer).toBe(await publicKeyFrom(privateKey))
    expect(sentToServer).not.toBe(oldKeys.publicKey)

    const stored = await loadKeys('u1')
    expect(stored!.publicKey).toBe(sentToServer)
    expect(await unlockPrivateKey(stored!.locked, 'my brand new password')).toBe(privateKey)
    await expect(unlockPrivateKey(stored!.locked, 'the old password')).rejects.toThrow()

    expect(await loadContacts('u1')).toHaveLength(1)
    expect(await listMessages('u1', privateKey)).toEqual([])
})

it('changes nothing on this device if the server refuses', async () => {
    vi.mocked(resetPublicKey).mockRejectedValue(new Error('Please sign in with Google again, then try again'))
    await expect(resetKeys('u1', 'my brand new password')).rejects.toThrow('sign in with Google again')

    const stored = await loadKeys('u1')
    expect(stored!.publicKey).toBe(oldKeys.publicKey)
    expect(await unlockPrivateKey(stored!.locked, 'the old password')).toBe(oldKeys.privateKey)
    expect((await listMessages('u1', oldKeys.privateKey)).map((m) => m.text)).toEqual(['old secret'])
})