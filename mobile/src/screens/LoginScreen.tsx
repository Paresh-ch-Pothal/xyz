import { useState } from 'react'
import { Image, StyleSheet, Text, View } from 'react-native'
import { signInWithGoogle } from '../services/google'
import { colors } from '../theme'
import { Button, Card, ErrorText } from '../ui/components'

export function LoginScreen() {
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    async function signIn() {
        setError('')
        setBusy(true)
        try {
            await signInWithGoogle()
        } catch {
            setError('Sign-in failed. Check your internet and try again.')
        }
        setBusy(false)
    }

    return (
        <View style={styles.page}>
            <Image source={require('../../assets/wrapkey-logo-dark.png')} style={styles.logo} accessibilityLabel="WrapKey" />
            <Text style={styles.title}>Private messages on any chat app</Text>
            <Text style={styles.text}>Lock a message here. Only your friend can open it.</Text>
            <Card>
                <Text style={styles.bold}>Getting started</Text>
                <Text style={styles.text}>1. Sign in with Google.</Text>
                <Text style={styles.text}>2. Choose a username and enter your number.</Text>
                <Text style={styles.text}>3. Create a message password and remember it.</Text>
            </Card>
            <Button title="Continue with Google" busy={busy} busyTitle="Signing in..." onPress={signIn} />
            {error !== '' && <ErrorText message={error} />}
        </View>
    )
}

const styles = StyleSheet.create({
    page: { gap: 16 },
    title: { fontSize: 28, fontWeight: '700', color: colors.text },
    text: { fontSize: 16, color: colors.muted },
    bold: { fontSize: 16, fontWeight: '700', color: colors.text },
    logo: { width: 180, height: 180, alignSelf: 'center', resizeMode: 'contain' },
})