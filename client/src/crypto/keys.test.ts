import { expect, it } from 'vitest'
import { lockPrivateKey, unlockPrivateKey } from './keys'

it('unlocks only with the right passphrase', async () => {
    const locked = await lockPrivateKey('my-secret-key', 'correct horse battery')
    expect(await unlockPrivateKey(locked, 'correct horse battery')).toBe('my-secret-key')
    await expect(unlockPrivateKey(locked, 'wrong passphrase')).rejects.toThrow('Wrong passphrase')
})