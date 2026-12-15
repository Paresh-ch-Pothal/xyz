import { Card } from './Ui'

const questions: [string, string][] = [
    ['How do I send a secret message?', 'Open Send, choose a friend, write your message and tap Lock message. Then tap Share on WhatsApp, or Copy and paste it into any chat.'],
    ['How do I read a message I received?', 'Copy the whole message in WhatsApp, open Read, paste it and tap Unlock message. It is saved in your Vault automatically.'],
    ['Why can’t I read a message?', 'The friend who sent it must be in your Contacts, and the message must be meant for you. Copy the whole text, from the start.'],
    ['What is the message password?', 'It works like a phone PIN. It locks your secret key on this device. XYZ never sees it, so nobody can reset it for you.'],
    ['What is the safety number?', 'A code made from both of your keys. Call your friend: if you both see the same number, you are really talking to each other.'],
    ['What does “key has changed” mean?', 'Your friend’s key is different from the one you saved. They may have a new device, or someone may be pretending. Call them before you trust it.'],
    ['Why do I need a backup?', 'Your key and messages live only in this browser. If the browser data is cleared, a backup file and your message password bring everything back. Make a new backup after adding friends or reading messages.'],
    ['I forgot my message password.', 'It cannot be recovered. If you have no way to unlock the key, your old messages cannot be opened.'],
]

export function HelpPanel() {
    return (
        <div className="flex flex-col gap-3">
            {questions.map(([question, answer]) => (
                <Card key={question}>
                    <details>
                        <summary className="font-bold">{question}</summary>
                        <p className="mt-2 text-muted">{answer}</p>
                    </details>
                </Card>
            ))}
        </div>
    )
}