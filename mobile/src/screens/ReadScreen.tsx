import * as Clipboard from 'expo-clipboard'
import { useEffect, useState } from 'react'
import { StyleSheet, Text, TextInput, View } from 'react-native'
import { decryptMessage, type Message } from '../crypto/message'
import { saveMessage, type Keys } from '../services/vault.services'
import { loadContacts } from '../storage/contact.storage'
import { colors } from '../theme'
import { Button, Card, ErrorText, Step } from '../ui/components'

type Props = { userId: string; myName: string; keys: Keys; sharedText?: string; onSharedHandled?: () => void }

export function ReadScreen({ userId, myName, keys, sharedText, onSharedHandled }: Props) {
    const [input, setInput] = useState('')
    const [message, setMessage] = useState<Message>()
    const [note, setNote] = useState('')
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)

    useEffect(() => {
        if (!sharedText) return
        setInput(sharedText)
        void unlock(sharedText)
        onSharedHandled?.()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sharedText])

    async function paste() {
        setInput(await Clipboard.getStringAsync())
    }

    async function unlock(text = input) {
        setMessage(undefined)
        setNote('')
        setError('')
        // Picks out the XYZ text even if extra words were copied with it
        const encoded = text.match(/(?:XYZ1|WK1)\.[A-Za-z0-9_-]+/)?.[0]
        if (!encoded) return setError('No WrapKey message found in this text')

        setBusy(true)
        let problem = ''
        let opened: Message
        try {
            const contacts = await loadContacts(userId)
            opened = await decryptMessage({
                encoded,
                myId: myName,
                myPrivateKey: keys.privateKey,
                getPublicKey: async (sender) => {
                    const key = contacts.find((c) => c.username === sender)?.publicKey
                    if (!key) problem = `Add @${sender} as a contact first`
                    return key
                },
            })
        } catch {
            setBusy(false)
            return setError(problem || 'Cannot open this message. It may be damaged or not meant for you. If you or your friend reset keys recently, both of you should search each other again in Contacts and update.')
        }
        setMessage(opened)

        try {
            const result = await saveMessage(userId, keys, opened)
            setNote(result === 'saved' ? 'Saved in your vault' : 'Already saved in your vault')
        } catch {
            setNote('Opened, but could not save it')
        }
        setBusy(false)
    }

    return (
        <View style={styles.page}>
            <Step number={1} title="Copy the message">
                <Text style={styles.muted}>In WhatsApp, press and hold the message, then tap Copy.</Text>
            </Step>
            <Step number={2} title="Paste it here">
                <Button title="Paste from clipboard" variant="outline" onPress={paste} />
                <TextInput style={styles.input} multiline textAlignVertical="top" placeholder="XYZ1...."
                    placeholderTextColor="#8AA19C" autoCapitalize="none" autoCorrect={false}
                    accessibilityLabel="Locked message" value={input} onChangeText={setInput} />

                <Button title="Unlock message" busy={busy} busyTitle="Unlocking..." onPress={() => unlock()} />
            </Step>
            {message && (
                <Card>
                    <Text style={styles.bold}>From @{message.senderId}</Text>
                    <Text style={styles.text}>{message.text}</Text>
                    <Text style={styles.muted}>{new Date(message.sentAt).toLocaleString()}</Text>
                    {note !== '' && <Text style={styles.note}>{note}</Text>}
                </Card>
            )}
            {error !== '' && <ErrorText message={error} />}
        </View>
    )
}

const styles = StyleSheet.create({
    page: { gap: 24 },
    muted: { fontSize: 15, color: colors.muted },
    bold: { fontSize: 16, fontWeight: '700', color: colors.text },
    text: { fontSize: 20, color: colors.text, marginVertical: 4 },
    note: { fontSize: 14, color: colors.brand },
    input: {
        minHeight: 110, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white,
        borderRadius: 12, padding: 12, fontSize: 12, color: colors.text,
    },
})