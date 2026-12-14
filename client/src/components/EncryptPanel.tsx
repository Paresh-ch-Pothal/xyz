import { useEffect, useState } from 'react'
import { encryptMessage } from '../crypto/message'
import { loadContacts } from '../storage/contact.storage'
import type { Contact } from '../types/contact'

type Props = { userId: string; myName: string; privateKey: string }

export function EncryptPanel({ userId, myName, privateKey }: Props) {
    const [contacts, setContacts] = useState<Contact[]>([])
    const [to, setTo] = useState('')
    const [text, setText] = useState('')
    const [result, setResult] = useState('')
    const [status, setStatus] = useState('')

    useEffect(() => {
        loadContacts(userId).then(setContacts).catch(() => setStatus('Cannot read contacts'))
    }, [userId])

    async function encrypt() {
        const contact = contacts.find((c) => c.username === to)
        if (!contact || !text.trim()) return setStatus('Choose a contact and type a message')
        try {
            setResult(await encryptMessage({
                text,
                senderId: myName,
                recipientId: contact.username,
                senderPrivateKey: privateKey,
                recipientPublicKey: contact.publicKey,
            }))
            setStatus('')
        } catch {
            setStatus('Could not encrypt the message')
        }
    }

    async function copy() {
        try {
            await navigator.clipboard.writeText(result)
            setStatus('Copied')
        } catch {
            setStatus('Select the text and copy it yourself')
        }
    }

    return (
        <div className="flex flex-col gap-3">
            <select className="rounded border p-2" value={to}
                onChange={(e) => { setTo(e.target.value); setResult('') }}>
                <option value="">Choose a contact</option>
                {contacts.map((c) => <option key={c.username} value={c.username}>@{c.username}</option>)}
            </select>
            <textarea className="rounded border p-2" rows={4} maxLength={2000} placeholder="Your message"
                value={text} onChange={(e) => { setText(e.target.value); setResult('') }} />
            <button className="rounded bg-black p-2 text-white" onClick={encrypt}>Encrypt</button>
            {result && (
                <>
                    <textarea className="rounded border p-2 text-xs" rows={5} readOnly value={result} />
                    <button className="rounded border p-2" onClick={copy}>Copy</button>
                    <a className="rounded bg-green-700 p-2 text-center text-white" target="_blank" rel="noreferrer"
                        href={`https://wa.me/?text=${encodeURIComponent(result)}`}>Share on WhatsApp</a>
                </>
            )}
            {status && <p>{status}</p>}
        </div>
    )
}