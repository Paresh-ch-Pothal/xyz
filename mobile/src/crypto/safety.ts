import * as sodium from 'react-native-libsodium'

// Works out your public key from your private key
// export async function publicKeyFrom(privateKey: string): Promise<string> {
//     await sodium.ready
//     return sodium.to_base64(sodium.crypto_scalarmult_base(sodium.from_base64(privateKey)))
// }

// Sorting the keys gives both friends the same number
export async function safetyNumber(keyA: string, keyB: string): Promise<string> {
    await sodium.ready
    const hash = sodium.crypto_generichash(32, [keyA, keyB].sort().join('|'), null)
    const groups: string[] = []
    for (let i = 0; i < 30; i += 5) {
        const value = hash.slice(i, i + 5).reduce((total, byte) => total * 256 + byte, 0)
        groups.push(String(value % 100000).padStart(5, '0'))
    }
    return groups.join(' ')
}