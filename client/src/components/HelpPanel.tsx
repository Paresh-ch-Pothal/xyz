import { Card } from './Ui'

type Topic = { title: string; steps: string[]; note?: string }

const topics: Topic[] = [
    {
        title: 'Getting started',
        steps: [
            'Sign in with Google and choose a username.',
            'Create a message password. It locks your messages, like a phone PIN.',
            'Save your recovery code. It is your safety net if you forget the password.',
            'Open Contacts and search your friend’s username. Call them and compare the safety number.',
            'Ask your friend to add you the same way. Both of you must add each other.',
        ],
    },
    {
        title: 'Send a message',
        steps: [
            'Open Send and choose a friend.',
            'Write your message and tap Lock message.',
            'Tap Share, or Copy and paste it into any chat app.',
        ],
    },
    {
        title: 'Read a message',
        steps: [
            'In your chat app, copy the whole locked message.',
            'Open Read and paste it.',
            'Tap Unlock message. It is saved in your Vault automatically.',
        ],
    },
    {
        title: 'Change my message password',
        steps: ['Open Security, then Change your message password.', 'Type the current password and the new one.'],
        note: 'Nothing else changes: your messages, keys and friends stay exactly as they were.',
    },
    {
        title: 'I forgot my message password',
        steps: [
            'On the unlock screen, tap “Forgot your message password?”.',
            'If you saved a recovery code, type it and choose a new password. You lose nothing.',
            'If you have no code, tap “Start over with new keys”. See the next topic for what happens.',
        ],
    },
    {
        title: 'I started over with new keys: what now?',
        steps: [
            'Send your friends the ready-made message WrapKey shows you after the reset.',
            'Each friend opens Contacts, searches your username, calls you to compare the new safety number, and taps “update contact”.',
            'Until a friend does that, messages between you will not open, in either direction.',
            'You do not need to add anyone again. Your own contacts stay saved.',
            'Your old messages are kept locked. To get them back, open Security, then Old messages, and type your old password or old recovery code.',
        ],
    },
    {
        title: 'A friend’s key changed',
        steps: [
            'Open Contacts and search their username. You will see a red warning with a new safety number.',
            'Call your friend and compare the number. It must be exactly the same on both screens.',
            'If it matches, tap “update contact”. If it does not, do not trust it.',
        ],
        note: 'This usually means they forgot their password or changed device, but it could also be someone pretending to be them. That is why you compare the number.',
    },
    {
        title: 'A message will not open',
        steps: [
            'Make sure you copied the whole message, from the start.',
            'Check that the sender is in your Contacts.',
            'If you or the sender started over with new keys recently, both of you should search each other in Contacts and update.',
        ],
    },
    {
        title: 'Backup, new phone or new browser',
        steps: [
            'On your old device, open Backup and download the file. Do this again after adding friends or reading messages.',
            'On the new device, sign in with the same Google account.',
            'Choose “Restore”, pick the file, and type your message password or your recovery code.',
        ],
    },
]

export function HelpPanel() {
    return (
        <div className="flex flex-col gap-3">
            {topics.map((topic) => (
                <Card key={topic.title}>
                    <details>
                        <summary className="font-bold">{topic.title}</summary>
                        <ol className="mt-2 list-decimal pl-5">
                            {topic.steps.map((step) => <li key={step} className="mb-1">{step}</li>)}
                        </ol>
                        {topic.note && <p className="mt-2 text-muted">{topic.note}</p>}
                    </details>
                </Card>
            ))}
        </div>
    )
}