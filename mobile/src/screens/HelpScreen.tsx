import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme'
import { Card } from '../ui/components'

const questions: [string, string][] = [
    ['How do you are I send a secret message?', 'Open Send, choose a friend, write your message and tap Lock message. Then tap Share in any app, or Copy and paste it into any chat.'],
    ['How do I read a message I received?', 'Copy the whole message in your chat app, open Read, tap Paste from clipboard, then Unlock message. It is saved in your Vault automatically.'],
    ['Why can’t I read a message?', 'The friend who sent it must be in your Contacts, and the message must be meant for you. Copy the whole text, from the start.'],
    ['What is the message password?', 'It works like a phone PIN. It locks your secret key on this phone. XYZ never sees it, so nobody can reset it for you.'],
    ['What is the safety number?', 'A code made from both of your keys. Call your friend: if you both see the same number, you are really talking to each other.'],
    ['What does “key has changed” mean?', 'Your friend’s key is different from the one you saved. They may have a new device, or someone may be pretending. Call them before you trust it.'],
    ['Why do I need a backup?', 'Your key and messages live only on this phone. If the app data is cleared or you change phones, a backup file and your message password bring everything back. Make a new backup after adding friends or reading messages.'],
    ['I forgot my message password.', 'It cannot be recovered. If you have no way to unlock the key, your old messages cannot be opened.'],
]

function Question({ question, answer }: { question: string; answer: string }) {
    const [open, setOpen] = useState(false)
    return (
        <Card>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen(!open)}>
                <Text style={styles.question}>{open ? '− ' : '+ '}{question}</Text>
            </Pressable>
            {open && <Text style={styles.answer}>{answer}</Text>}
        </Card>
    )
}

export function HelpScreen() {
    return (
        <View style={styles.page}>
            {questions.map(([q, a]) => <Question key={q} question={q} answer={a} />)}
        </View>
    )
}

const styles = StyleSheet.create({
    page: { gap: 12 },
    question: { fontSize: 16, fontWeight: '700', color: colors.text },
    answer: { fontSize: 16, color: colors.muted, marginTop: 8 },
})