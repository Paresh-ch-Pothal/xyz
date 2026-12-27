import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { resetPasswordWithCode } from '../services/security.services'
import type { Keys } from '../services/vault.services'
import { colors } from '../theme'
import { Button, Card, CheckRow, ErrorText, Field, LinkButton } from '../ui/components'

type Props = {
    userId: string
    hasRecovery: boolean
    onDone: (keys: Keys) => void
    onStartOver: () => void
    onCancel: () => void
}

export function ForgotPasswordScreen({ userId, hasRecovery, onDone, onStartOver, onCancel }: Props) {
    const [code, setCode] = useState('')
    const [password, setPassword] = useState('')
    const [confirm, setConfirm] = useState('')
    const [show, setShow] = useState(false)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    async function submit() {
        setError('')
        if (password.length < 10) return setError('Use at least 10 characters')
        if (password !== confirm) return setError('The two passwords do not match')
        setBusy(true)
        try {
            onDone(await resetPasswordWithCode(userId, code, password))
        } catch (err) {
            setError((err as Error).message)
            setBusy(false)
        }
    }

    if (!hasRecovery) {
        return (
            <View style={styles.page}>
                <Text style={styles.title}>Forgot your message password?</Text>
                <Card>
                    <Text style={styles.text}>No recovery code was saved on this phone, so the password cannot be recovered.</Text>
                    <Text style={styles.text}>
                        You can start over with new keys. Your old messages stay locked on this phone, and you can bring them
                        back later if you remember the old password.
                    </Text>
                </Card>
                <Button title="Start over with new keys" onPress={onStartOver} />
                <Button title="Back" variant="outline" onPress={onCancel} />
            </View>
        )
    }

    return (
        <View style={styles.page}>
            <Text style={styles.title}>Forgot your message password?</Text>
            <Card><Text style={styles.text}>Type your recovery code and choose a new password. Nothing will be lost.</Text></Card>
            <Field label="Recovery code" autoCapitalize="characters" autoCorrect={false} value={code} onChangeText={setCode} />
            <Field label="New message password" secureTextEntry={!show} autoCapitalize="none" autoCorrect={false}
                value={password} onChangeText={setPassword} />
            <Field label="Type it again" secureTextEntry={!show} autoCapitalize="none" autoCorrect={false}
                value={confirm} onChangeText={setConfirm} />
            <CheckRow label="Show password" checked={show} onChange={setShow} />
            <Button title="Set new password" busy={busy} busyTitle="Please wait..." onPress={submit} />
            <LinkButton title="I don’t have my recovery code" onPress={onStartOver} />
            <Button title="Back" variant="outline" onPress={onCancel} />
            {error !== '' && <ErrorText message={error} />}
        </View>
    )
}

const styles = StyleSheet.create({
    page: { gap: 16 },
    title: { fontSize: 24, fontWeight: '700', color: colors.text },
    text: { fontSize: 16, color: colors.muted },
})