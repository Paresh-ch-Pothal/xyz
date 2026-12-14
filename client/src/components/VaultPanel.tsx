import { useEffect, useState } from 'react'
import type { Message } from '../crypto/message'
import { deleteMessage, listMessages } from '../services/vault.services';


export function VaultPanel({ userId, privateKey }: { userId: string; privateKey: string }) {
    const [messages, setMessages] = useState<Message[]>([])
    const [search, setSearch] = useState('')
    const [status, setStatus] = useState('Loading...')

    useEffect(() => {
        listMessages(userId, privateKey)
            .then((list) => { setMessages(list); setStatus('') })
            .catch(() => setStatus('Cannot open the vault'))
    }, [userId, privateKey])

    async function remove(message: Message) {
        try {
            await deleteMessage(userId, message)
            setMessages((list) => list.filter((m) => m !== message))
        } catch {
            setStatus('Could not delete the message')
        }
    }

    const query = search.toLowerCase()
    const shown = messages.filter((m) => `${m.senderId} ${m.text}`.toLowerCase().includes(query))

    return (
        <div className="flex flex-col gap-3">
            <input className="rounded border p-2" placeholder="Search messages"
                value={search} onChange={(e) => setSearch(e.target.value)} />
            {status && <p>{status}</p>}
            {!status && shown.length === 0 && <p>No messages found.</p>}
            {shown.map((m) => (
                <div key={`${m.senderId}-${m.messageId}`} className="rounded border p-3">
                    <p className="font-bold">From @{m.senderId}</p>
                    <p className="whitespace-pre-wrap">{m.text}</p>
                    <p className="text-sm">{new Date(m.sentAt).toLocaleString()}</p>
                    <button className="text-sm text-red-600 underline" onClick={() => remove(m)}>Delete</button>
                </div>
            ))}
        </div>
    )
}