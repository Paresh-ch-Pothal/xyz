import * as Clipboard from 'expo-clipboard'
import { useEffect, useState } from 'react'
import { Linking, Share, StyleSheet, Text, TextInput, View } from 'react-native'
import { encryptMessage } from '../crypto/message'
import { loadContacts } from '../storage/contact.storage'
import { colors } from '../theme'
import type { Contact } from '../types/contact'
import { Button, Chip, ErrorText, Step } from '../ui/components'
import { findContact } from '../services/contact.services'

type Props = { userId: string; myName: string; privateKey: string }

export function SendScreen({ userId, myName, privateKey }: Props) {
    const [contacts, setContacts] = useState<Contact[]>([])
    const [to, setTo] = useState('')
    const [text, setText] = useState('')
    const [result, setResult] = useState('')
    const [status, setStatus] = useState('')
    const [error, setError] = useState('')

    const [busy, setBusy] = useState(false)

    useEffect(() => {
        loadContacts(userId).then(setContacts).catch(() => setError('Cannot read contacts'))
    }, [userId])

    async function lock() {
        const contact = contacts.find((c) => c.username === to)
        if (!contact || !text.trim()) return setError('Choose a friend and type a message')
        setError('')
        setStatus('')
        setBusy(true)
        try {
            // If the friend reset their keys, a message locked with the old key could never be opened
            const latest = await findContact(contact.username).catch(() => undefined)
            if (latest && latest.contact.publicKey !== contact.publicKey) {
                setResult('')
                return setError(
                    `@${contact.username} has a new key. Open Contacts, search @${contact.username}, ` +
                    'compare the safety number, and update the contact first.',
                )
            }
            setResult(await encryptMessage({
                text,
                senderId: myName,
                recipientId: contact.username,
                senderPrivateKey: privateKey,
                recipientPublicKey: contact.publicKey,
            }))
        } catch {
            setError('Could not lock the message')
        } finally {
            setBusy(false)
        }
    }

    async function copy() {
        await Clipboard.setStringAsync(result)
        setStatus('Copied')
    }

    async function shareAnywhere() {
        try {
            await Share.share({ message: result })
        } catch {
            setError('Could not open the share menu')
        }
    }

    async function shareWhatsApp() {
        try {
            await Linking.openURL(`https://wa.me/?text=${encodeURIComponent(result)}`)
        } catch {
            setError('Could not open WhatsApp. Use Copy instead.')
        }
    }

    return (
        <View style={styles.page}>
            <Step number={1} title="Choose a friend">
                {contacts.length === 0 ? (
                    <Text style={styles.muted}>No friends yet. Add one in Contacts.</Text>
                ) : (
                    <View style={styles.chips}>
                        {contacts.map((c) => (
                            <Chip key={c.username} label={`@${c.username}`} selected={to === c.username}
                                onPress={() => { setTo(c.username); setResult('') }} />
                        ))}
                    </View>
                )}
            </Step>
            <Step number={2} title="Write your message">
                <TextInput style={styles.input} multiline maxLength={2000} textAlignVertical="top"
                    accessibilityLabel="Your message" value={text} onChangeText={(t) => { setText(t); setResult('') }} />
                <Button title="Lock message" busy={busy} busyTitle="Checking..." onPress={lock} />
            </Step>
            <Step number={3} title="Send it">
                {result ? (
                    <>
                        <Text style={styles.locked} numberOfLines={3}>{result}</Text>
                        <Button title="Share in any app" onPress={shareAnywhere} />
                        <Button title="Share on WhatsApp" variant="outline" onPress={shareWhatsApp} />
                        <Button title="Copy" variant="outline" onPress={copy} />
                    </>
                ) : (
                    <Text style={styles.muted}>Your locked message will appear here.</Text>
                )}
                {status !== '' && <Text style={styles.muted}>{status}</Text>}
            </Step>
            {error !== '' && <ErrorText message={error} />}
        </View>
    )
}

const styles = StyleSheet.create({
    page: { gap: 24 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    muted: { fontSize: 15, color: colors.muted },
    input: {
        minHeight: 110, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white,
        borderRadius: 12, padding: 12, fontSize: 16, color: colors.text,
    },
    locked: { fontSize: 12, color: colors.muted },
})