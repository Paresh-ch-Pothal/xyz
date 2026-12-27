import * as sodium from 'react-native-libsodium'

// No look-alike characters (no 0/O, 1/I/L, U), so the code is easy to read and type
const ALPHABET = 'ABCDEFGHJKMNPQRSTVWXYZ23456789'
const LENGTH = 24 // 24 characters is about 117 bits of randomness: impossible to guess

/** Groups the code in fours, like XXXX-XXXX-XXXX-XXXX-XXXX-XXXX. */
export const formatRecoveryCode = (raw: string) => raw.match(/.{1,4}/g)?.join('-') ?? ''

/** Removes spaces and dashes and capitalises, so people can type the code loosely. */
export const normalizeRecoveryCode = (input: string) => input.replace(/[\s-]/g, '').toUpperCase()

export async function generateRecoveryCode(): Promise<string> {
    await sodium.ready
    let code = ''
    for (let i = 0; i < LENGTH; i++) code += ALPHABET[sodium.randombytes_uniform(ALPHABET.length)]
    return formatRecoveryCode(code)
}