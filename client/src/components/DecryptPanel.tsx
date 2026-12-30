import { useState } from 'react'
import { decryptMessage, type Message } from '../crypto/message'
import { saveMessage } from '../services/vault.services'
import { loadContacts } from '../storage/contact.storage'
import { Card, field, primary, Step } from './Ui'

type Props = { userId: string; myName: string; privateKey: string }

export function DecryptPanel({ userId, myName, privateKey }: Props) {
    const [input, setInput] = useState('')
    const [message, setMessage] = useState<Message>()
    const [error, setError] = useState('')
    const [note, setNote] = useState('')

    async function decrypt() {
        setMessage(undefined)
        setError('')
        setNote('')
        const encoded = input.match(/(?:XYZ1|WK1)\.[A-Za-z0-9_-]+/)?.[0]
        if (!encoded) return setError('No WrapKey message found in this text')

        let problem = ''
        let opened: Message
        try {
            const contacts = await loadContacts(userId)
            opened = await decryptMessage({
                encoded,
                myId: myName,
                myPrivateKey: privateKey,
                getPublicKey: async (sender) => {
                    const key = contacts.find((c) => c.username === sender)?.publicKey
                    if (!key) problem = `Add @${sender} as a contact first`
                    return key
                },
            })
        } catch {
            return setError(problem || 'Cannot open this message. It may be damaged or not meant for you. If you or your friend reset keys recently, both of you should search each other again in Contacts and update')
        }
        setMessage(opened)

        try {
            const result = await saveMessage(userId, privateKey, opened)
            setNote(result === 'saved' ? 'Saved in your vault' : 'Already saved in your vault')
        } catch {
            setNote('Opened, but could not save it')
        }
    }

    // return (
    //     <div className="flex flex-col gap-3">
    //         <textarea className="rounded border p-2 text-xs" rows={5} placeholder="Paste the message here"
    //             value={input} onChange={(e) => setInput(e.target.value)} />
    //         <button className="rounded bg-black p-2 text-white" onClick={decrypt}>Decrypt</button>
    //         {message && (
    //             <div className="rounded border p-3">
    //                 <p className="font-bold">From @{message.senderId}</p>
    //                 <p className="whitespace-pre-wrap">{message.text}</p>
    //                 <p className="text-sm">{new Date(message.sentAt).toLocaleString()}</p>
    //                 {note && <p className="text-sm text-green-700">{note}</p>}
    //             </div>
    //         )}
    //         {error && <p className="text-red-600">{error}</p>}
    //     </div>
    // )


    return (
        <div className="flex flex-col gap-6">
            <Step number={1} title="Copy the message">
                <p className="text-muted">In WhatsApp, press and hold the message, then tap Copy. On a computer, select the text and copy it.</p>
            </Step>
            <Step number={2} title="Paste it here">
                <textarea className={`${field} text-xs`} rows={5} aria-label="Locked message"
                    placeholder="XYZ1...." value={input} onChange={(e) => setInput(e.target.value)} />
                <button className={primary} onClick={decrypt}>Unlock message</button>
            </Step>
            {message && (
                <Card>
                    <p className="font-bold">From @{message.senderId}</p>
                    <p className="whitespace-pre-wrap break-words text-xl">{message.text}</p>
                    <p className="text-sm text-muted">{new Date(message.sentAt).toLocaleString()}</p>
                    {note && <p className="text-sm text-brand">{note}</p>}
                </Card>
            )}
            {error && <p role="alert" className="text-red-700">{error}</p>}
        </div>
    )
}