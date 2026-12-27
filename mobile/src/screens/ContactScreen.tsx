import { useEffect, useState } from 'react'
import { Platform, StyleSheet, Text, View } from 'react-native'
import { safetyNumber } from '../crypto/safety'
import { findContact } from '../services/contact.services'
import { loadContacts, saveContacts } from '../storage/contact.storage'
import { colors } from '../theme'
import type { Contact } from '../types/contact'
import { Button, Card, ErrorText, Field, Step } from '../ui/components'

type Found = Contact & { number: string; changed: boolean; resetAt?: string }

export function ContactsScreen({ userId, myKey }: { userId: string; myKey: string }) {
    const [contacts, setContacts] = useState<Contact[]>([])
    const [username, setUsername] = useState('')
    const [found, setFound] = useState<Found>()
    const [searching, setSearching] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        loadContacts(userId).then(setContacts).catch(() => setError('Cannot read contacts'))
    }, [userId])

    async function search() {
        setError('')
        setFound(undefined)
        setSearching(true)
        try {
            const { contact } = await findContact(username.trim().toLowerCase())
            const saved = contacts.find((c) => c.username === contact.username)
            setFound({
                username: contact.username,
                publicKey: contact.publicKey,
                number: await safetyNumber(myKey, contact.publicKey),
                changed: !!saved && saved.publicKey !== contact.publicKey,
                resetAt: contact.keyResetAt,
            })
        } catch (err) {
            setError((err as Error).message)
        }
        setSearching(false)
    }

    async function add() {
        if (!found) return
        const next = [
            ...contacts.filter((c) => c.username !== found.username),
            { username: found.username, publicKey: found.publicKey },
        ]
        await saveContacts(userId, next)
        setContacts(next)
        setFound(undefined)
        setUsername('')
    }

    return (
        <View style={styles.page}>
            <Step number={1} title="Find your friend">
                <Field label="Friend's username" autoCapitalize="none" autoCorrect={false}
                    value={username} onChangeText={setUsername} />
                <Button title="Search" busy={searching} busyTitle="Searching..." onPress={search} />
                {error !== '' && <ErrorText message={error} />}
            </Step>
            <Step number={2} title="Check and add">
                {found ? (
                    <Card>
                        <Text style={styles.bold}>@{found.username}</Text>
                        {found.changed && (
                            <Text accessibilityRole="alert" style={styles.warning}>
                                Warning: this key has changed
                                {found.resetAt ? ` (reset on ${new Date(found.resetAt).toLocaleDateString()})` : ''}.
                                It happens when someone forgets their password or changes phone, but it could also be someone pretending.
                            </Text>
                        )}
                        <Text style={styles.number}>{found.number}</Text>
                        <Text style={styles.muted}>
                            {found.changed
                                ? 'Call your friend. Only continue if both screens show this same new number.'
                                : 'Call your friend. Both screens must show the same number.'}
                        </Text>
                        <Button title={found.changed ? 'The new number matches, update contact' : 'It matches, add contact'}
                            onPress={add} />
                    </Card>
                ) : (
                    <Text style={styles.muted}>The safety number will appear here.</Text>
                )}
            </Step>
            <Text style={styles.heading}>My contacts</Text>
            {contacts.length === 0 && <Text style={styles.muted}>No contacts yet.</Text>}
            {contacts.map((c) => (
                <Card key={c.username}>
                    <Text style={styles.bold}>@{c.username}</Text>
                </Card>
            ))}
        </View>
    )
}

const styles = StyleSheet.create({
    page: { gap: 24 },
    bold: { fontSize: 16, fontWeight: '700', color: colors.text },
    heading: { fontSize: 18, fontWeight: '700', color: colors.text },
    muted: { fontSize: 15, color: colors.muted },
    warning: { fontSize: 15, fontWeight: '700', color: colors.error, marginVertical: 6 },
    number: { fontSize: 18, color: colors.text, marginVertical: 6, fontFamily: Platform.select({ android: 'monospace', default: 'Courier' }) },
})