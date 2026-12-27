import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { confirmItsYou, resetKeys } from '../services/reset.services'
import type { Keys } from '../services/vault.services'
import { colors } from '../theme'
import { Button, Card, CheckRow, ErrorText, Field } from '../ui/components'

type Props = { userId: string; onDone: (keys: Keys) => void; onCancel: () => void }

export function ResetKeysScreen({ userId, onDone, onCancel }: Props) {
    const [understood, setUnderstood] = useState(false)
    const [password, setPassword] = useState('')
    const [confirm, setConfirm] = useState('')
    const [show, setShow] = useState(false)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    async function reset() {
        setError('')
        if (!understood) return setError('Tick the box to confirm that you understand')
        if (password.length < 10) return setError('Use at least 10 characters')
        if (password !== confirm) return setError('The two passwords do not match')
        setBusy(true)
        try {
            await confirmItsYou()
            onDone(await resetKeys(userId, password))
        } catch (err) {
            setError((err as Error).message)
            setBusy(false)
        }
    }

    return (
        <View style={styles.page}>
            <Text style={styles.title}>Start over with new keys</Text>
            <Card>
                <Text style={styles.bold}>Please read this first</Text>
                <Text style={styles.text}>• Your old saved messages stay locked on this phone. You can bring them back later if you remember your old password or old recovery code.</Text>
                <Text style={styles.text}>• Messages friends already sent to your old key cannot be read.</Text>
                <Text style={styles.text}>• Your friends will see a “key changed” warning. They must compare the new safety number with you.</Text>
                <Text style={styles.text}>• This cannot be undone.</Text>
                <Text style={styles.text}>If you have a backup file or a recovery code, go back and use that instead. You will lose nothing.</Text>
            </Card>
            <CheckRow label="I understand" checked={understood} onChange={setUnderstood} />
            <Field label="New message password" secureTextEntry={!show} autoCapitalize="none" autoCorrect={false}
                value={password} onChangeText={setPassword} />
            <Field label="Type it again" secureTextEntry={!show} autoCapitalize="none" autoCorrect={false}
                value={confirm} onChangeText={setConfirm} />
            <CheckRow label="Show password" checked={show} onChange={setShow} />
            <Text style={styles.text}>Google will ask you to sign in once more, to prove it is really you.</Text>
            <Button title="Reset my keys" busy={busy} busyTitle="Please wait..." onPress={reset} />
            <Button title="Cancel" variant="outline" onPress={onCancel} />
            {error !== '' && <ErrorText message={error} />}
        </View>
    )
}

const styles = StyleSheet.create({
    page: { gap: 16 },
    title: { fontSize: 24, fontWeight: '700', color: colors.text },
    bold: { fontSize: 16, fontWeight: '700', color: colors.text },
    text: { fontSize: 16, color: colors.muted },
})