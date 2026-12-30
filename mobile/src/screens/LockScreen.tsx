
import { useEffect, useState } from 'react'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { confirmWithBiometrics } from '../services/lock.services'
import { colors } from '../theme'

type Props = { onUnlocked: () => void; onUsePassword: () => void }

/** Covers the whole app until the person passes the fingerprint, face or phone-PIN prompt. */
export function LockScreen({ onUnlocked, onUsePassword }: Props) {
    const [message, setMessage] = useState('')
    const [busy, setBusy] = useState(false)

    async function unlock() {
        setMessage('')
        setBusy(true)
        const ok = await confirmWithBiometrics('Unlock WrapKey').catch(() => false)
        setBusy(false)
        if (ok) onUnlocked()
        else setMessage('Not unlocked. Try again, or use your message password.')
    }

    useEffect(() => {
        void unlock() // ask straight away, like other apps do
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return (
        <View style={styles.cover}>
            <Image source={require('../../assets/wrapkey-mark.png')} style={{ width: 96, height: 96, resizeMode: 'contain' }} />
            <Text style={styles.title}>WrapKey is locked</Text>
            <Pressable accessibilityRole="button" disabled={busy} style={styles.primary} onPress={unlock}>
                <Text style={styles.primaryText}>{busy ? 'Waiting...' : 'Unlock'}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" hitSlop={8} onPress={onUsePassword}>
                <Text style={styles.link}>Use my message password instead</Text>
            </Pressable>
            {message !== '' && <Text style={styles.message}>{message}</Text>}
        </View>
    )
}

const styles = StyleSheet.create({
    cover: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.brand, alignItems: 'center', justifyContent: 'center', gap: 20, padding: 24 },
    title: { color: colors.white, fontSize: 24, fontWeight: '700' },
    primary: { backgroundColor: colors.white, borderRadius: 12, minHeight: 48, paddingHorizontal: 32, alignItems: 'center', justifyContent: 'center' },
    primaryText: { color: colors.brand, fontSize: 16, fontWeight: '700' },
    link: { color: colors.white, fontSize: 16, textDecorationLine: 'underline' },
    message: { color: colors.white, textAlign: 'center' },
})