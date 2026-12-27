import * as Clipboard from 'expo-clipboard'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme'
import { Button, Card, CheckRow, ErrorText, LinkButton } from '../ui/components'

type Props = {
    code: string
    continueLabel?: string
    skipLabel?: string
    onDone: () => void | Promise<void> // called after the person confirms they saved the code
    onSkip: () => void
}

/** Shows a recovery code once and makes sure the person saved it before going on. */
export function RecoveryCodeScreen({ code, continueLabel = 'Continue', skipLabel = 'Skip for now', onDone, onSkip }: Props) {
    const [saved, setSaved] = useState(false)
    const [copied, setCopied] = useState(false)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    async function copy() {
        await Clipboard.setStringAsync(code)
        setCopied(true)
    }

    async function confirm() {
        if (!saved) return setError('Tick the box after you have saved the code')
        setError('')
        setBusy(true)
        try {
            await onDone()
        } catch {
            setError('Could not save the code. Please try again.')
            setBusy(false)
        }
    }

    return (
        <View style={styles.page}>
            <Text style={styles.title}>Save your recovery code</Text>
            <Card>
                <Text style={styles.text}>
                    If you ever forget your message password, this code lets you choose a new one and lose nothing.
                </Text>
                <Text selectable accessibilityLabel="Recovery code" style={styles.code}>{code}</Text>
                <Text style={styles.text}>• Write it on paper, or keep it in a password manager.</Text>
                <Text style={styles.text}>• You will not see it again.</Text>
                <Text style={styles.text}>• Never send it to anyone. It works together with your phone or your backup file.</Text>
            </Card>
            <Button title={copied ? 'Copied' : 'Copy code'} variant="outline" onPress={copy} />
            <CheckRow label="I have saved this code" checked={saved} onChange={setSaved} />
            <Button title={continueLabel} busy={busy} busyTitle="Saving..." onPress={confirm} />
            <LinkButton title={skipLabel} onPress={onSkip} />
            {error !== '' && <ErrorText message={error} />}
        </View>
    )
}

const styles = StyleSheet.create({
    page: { gap: 16 },
    title: { fontSize: 24, fontWeight: '700', color: colors.text },
    text: { fontSize: 16, color: colors.muted },
    code: {
        fontSize: 20, fontWeight: '700', color: colors.text, textAlign: 'center', backgroundColor: '#EAF2F0',
        borderRadius: 12, padding: 12, marginVertical: 8, letterSpacing: 1,
    },
})