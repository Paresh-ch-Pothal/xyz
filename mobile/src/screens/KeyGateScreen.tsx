import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { lockPrivateKey, unlockPrivateKey } from '../crypto/keys'
import { generateKeys } from '../crypto/message'
import { savePublicKey } from '../services/user.services'
import { loadKeys, saveKeys, type StoredKeys } from '../storage/key.storage'
import { colors } from '../theme'
import { Button, Card, ErrorText, Field, PageLoader } from '../ui/components'
import { RestoreScreen } from './RestoreScreen'

/** The user's keys once the message password was entered. They live in memory only. */
export type Unlocked = { publicKey: string; privateKey: string }

type Props = { userId: string; serverKey?: string; onUnlock: (keys: Unlocked) => void }

export function KeyGateScreen({ userId, serverKey, onUnlock }: Props) {
    const [stored, setStored] = useState<StoredKeys>()
    const [loading, setLoading] = useState(true)
    const [busy, setBusy] = useState(false)
    const [passphrase, setPassphrase] = useState('')
    const [confirm, setConfirm] = useState('')
    const [show, setShow] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        loadKeys(userId)
            .then(setStored)
            .catch(() => setError('Cannot read phone storage'))
            .finally(() => setLoading(false))
    }, [userId])

    async function submit() {
        setError('')
        setBusy(true)
        try {
            let keys = stored
            let privateKey: string
            if (keys) {
                privateKey = await unlockPrivateKey(keys.locked, passphrase)
            } else {
                if (passphrase.length < 10) throw new Error('Use at least 10 characters')
                if (passphrase !== confirm) throw new Error('The two passwords do not match')
                const pair = await generateKeys()
                privateKey = pair.privateKey
                keys = { publicKey: pair.publicKey, locked: await lockPrivateKey(privateKey, passphrase) }
                await saveKeys(userId, keys)
                setStored(keys)
            }
            await savePublicKey(keys.publicKey) // safe to repeat
            onUnlock({ publicKey: keys.publicKey, privateKey })
        } catch (err) {
            setError((err as Error).message)
        }
        setBusy(false)
    }

    if (loading) return <PageLoader />
    if (!stored && serverKey) {
        return <RestoreScreen userId={userId} serverKey={serverKey} onRestored={setStored} />
    }

    return (
        <View style={styles.page}>
            <Text style={styles.title}>{stored ? 'Unlock your messages' : 'Create your message password'}</Text>
            <Card>
                <Text style={styles.text}>
                    {stored
                        ? 'Type the message password you created on this phone.'
                        : 'It locks your messages, like a phone PIN. Use 10 or more characters. If you forget it, nobody can recover it.'}
                </Text>
            </Card>
            <Field label="Message password" secureTextEntry={!show} autoCapitalize="none" autoCorrect={false}
                value={passphrase} onChangeText={setPassphrase} />
            {!stored && (
                <Field label="Type it again" secureTextEntry={!show} autoCapitalize="none" autoCorrect={false}
                    value={confirm} onChangeText={setConfirm} />
            )}
            <Pressable accessibilityRole="button" onPress={() => setShow(!show)}>
                <Text style={styles.link}>{show ? 'Hide password' : 'Show password'}</Text>
            </Pressable>
            <Button title={stored ? 'Unlock' : 'Create password'} busy={busy} busyTitle="Please wait..." onPress={submit} />
            {error !== '' && <ErrorText message={error} />}
        </View>
    )
}

const styles = StyleSheet.create({
    page: { gap: 16 },
    title: { fontSize: 24, fontWeight: '700', color: colors.text },
    text: { fontSize: 16, color: colors.muted },
    link: { color: colors.brand, fontWeight: '700', textDecorationLine: 'underline', fontSize: 16 },
})