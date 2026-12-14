import { expect, it } from 'vitest'
import { generateKeys } from './message'
import { safetyNumber } from './safety'

it('gives both friends the same safety number', async () => {
    const a = await generateKeys()
    const b = await generateKeys()
    expect(await safetyNumber(a.publicKey, b.publicKey)).toBe(
        await safetyNumber(b.publicKey, a.publicKey),
    )
})