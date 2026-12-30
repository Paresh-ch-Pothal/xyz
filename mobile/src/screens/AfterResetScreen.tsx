import * as Clipboard from 'expo-clipboard'
import { useState } from 'react'
import { Share, StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme'
import { Button, Card } from '../ui/components'

/** Shown right after starting over: tells the person what their friends must do. */
export function AfterResetScreen({ username, onDone }: { username: string; onDone: () => void }) {
    const [copied, setCopied] = useState(false)
    const text =
        `Hi! I started over with new keys on WrapKey, so my safety number changed. ` +
        `Please open WrapKey, go to Contacts, search @${username}, and call me to compare the new safety number. ` +
        `Then tap “update contact”. Until you do, messages between us will not open.`

    async function copy() {
        await Clipboard.setStringAsync(text)
        setCopied(true)
    }

    async function share() {
        try {
            await Share.share({ message: text })
        } catch {
            // the person closed the share menu
        }
    }

    return (
        <View style={styles.page}>
            <Text style={styles.title}>Now tell your friends</Text>
            <Card>
                <Text style={styles.text}>Your friends still have your old key. Until they update it, messages between you will not open.</Text>
                <Text style={styles.bold}>Send them this:</Text>
                <Text selectable style={styles.message}>{text}</Text>
            </Card>
            <Button title="Share" onPress={share} />
            <Button title={copied ? 'Copied' : 'Copy message'} variant="outline" onPress={copy} />
            <Text style={styles.text}>You do not need to add anyone again. Your own contacts are still saved.</Text>
            <Button title="Continue to WrapKey" onPress={onDone} />
        </View>
    )
}

const styles = StyleSheet.create({
    page: { gap: 16 },
    title: { fontSize: 24, fontWeight: '700', color: colors.text },
    text: { fontSize: 16, color: colors.muted },
    bold: { fontSize: 16, fontWeight: '700', color: colors.text, marginTop: 6 },
    message: { fontSize: 15, color: colors.text, backgroundColor: '#EAF2F0', borderRadius: 12, padding: 12 },
})