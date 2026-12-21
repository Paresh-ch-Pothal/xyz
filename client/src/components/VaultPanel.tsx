import { useEffect, useMemo, useRef, useState } from 'react'
import type { Message } from '../crypto/message'
import { groupConversations, type Conversation } from '../services/conversation'
import { deleteMessage, listMessages } from '../services/vault.services'
import { field, Spinner } from './Ui'

type Props = { userId: string; myName: string; privateKey: string }

const shortTime = (iso: string) => {
    const date = new Date(iso)
    return date.toDateString() === new Date().toDateString()
        ? date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : date.toLocaleDateString([], { day: 'numeric', month: 'short' })
}
const dayLabel = (iso: string) =>
    new Date(iso).toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })

function Avatar({ name }: { name: string }) {
    return (
        <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-brand font-bold uppercase text-white">
            {name[0]}
        </span>
    )
}

function Bubble({ message, onDelete }: { message: Message; onDelete: () => void }) {
    const [open, setOpen] = useState(false)
    const long = message.text.length > 300
    return (
        <div className="flex flex-col items-start">
            <div className="max-w-[85%] rounded-2xl border border-line bg-white px-3 py-2">
                <p className={`whitespace-pre-wrap break-words ${long && !open ? 'line-clamp-6' : ''}`}>{message.text}</p>
                {long && (
                    <button className="underline" onClick={() => setOpen(!open)}>{open ? 'Show less' : 'Show more'}</button>
                )}
                <p className="mt-1 text-right text-xs text-muted">
                    {new Date(message.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
            </div>
            <button className="px-1 text-xs text-red-700 underline" onClick={onDelete}>Delete</button>
        </div>
    )
}

type ViewProps = { convo: Conversation; onBack: () => void; onDelete: (m: Message) => void }

function ConversationView({ convo, onBack, onDelete }: ViewProps) {
    const [search, setSearch] = useState('')
    const scroller = useRef<HTMLDivElement>(null)
    const query = search.trim().toLowerCase()
    const shown = convo.messages.filter((m) => m.text.toLowerCase().includes(query))

    useEffect(() => {
        if (scroller.current && !query) scroller.current.scrollTop = scroller.current.scrollHeight
    }, [convo.messages.length, query])

    let lastDay = ''
    return (
        <>
            <div className="flex items-center gap-2 border-b border-line bg-white p-3">
                <button className="px-2 text-2xl md:hidden" aria-label="Back" onClick={onBack}>←</button>
                <Avatar name={convo.person} />
                <span className="font-bold">@{convo.person}</span>
            </div>
            <div className="bg-white p-2">
                <input className={field} aria-label="Search in this chat" placeholder="Search in this chat"
                    value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div ref={scroller} className="flex flex-1 flex-col gap-2 overflow-y-auto p-3">
                {shown.length === 0 && <p className="text-center text-muted">No messages found.</p>}
                {shown.map((m) => {
                    const day = dayLabel(m.sentAt)
                    const header = day !== lastDay
                    lastDay = day
                    return (
                        <div key={`${m.senderId}-${m.messageId}`} className="flex flex-col gap-2">
                            {header && <p className="self-center rounded-full bg-white px-3 py-1 text-xs text-muted">{day}</p>}
                            <Bubble message={m} onDelete={() => onDelete(m)} />
                        </div>
                    )
                })}
            </div>
        </>
    )
}

export function VaultPanel({ userId, myName, privateKey }: Props) {
    const [messages, setMessages] = useState<Message[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [search, setSearch] = useState('')
    const [selected, setSelected] = useState('')

    useEffect(() => {
        listMessages(userId, privateKey)
            .then(setMessages)
            .catch(() => setError('Cannot open the vault'))
            .finally(() => setLoading(false))
    }, [userId, privateKey])

    const conversations = useMemo(() => groupConversations(messages, myName), [messages, myName])
    const query = search.trim().toLowerCase()
    const matches = (m: Message) => m.text.toLowerCase().includes(query)
    const visible = conversations.filter((c) => !query || c.person.includes(query) || c.messages.some(matches))
    const current = conversations.find((c) => c.person === selected)

    async function remove(message: Message) {
        if (!confirm('Delete this message from your vault?')) return
        try {
            await deleteMessage(userId, message)
            setMessages((list) => list.filter((m) => m !== message))
        } catch {
            setError('Could not delete the message')
        }
    }

    if (loading) return <Spinner label="Loading..." />
    if (error) return <p role="alert" className="text-red-700">{error}</p>
    if (conversations.length === 0) {
        return <p className="text-muted">No saved messages yet. Messages you unlock in “Read a message” will appear here, grouped by sender.</p>
    }

    return (
        <div className="flex h-[70dvh] min-h-96 overflow-hidden rounded-2xl border border-line bg-white md:h-[75dvh]">
            <div className={`${current ? 'hidden md:flex' : 'flex'} w-full flex-col md:w-80 md:border-r md:border-line`}>
                <div className="p-3">
                    <input className={field} aria-label="Search people or messages" placeholder="Search people or messages"
                        value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
                <div className="flex-1 overflow-y-auto">
                    {visible.length === 0 && <p className="p-4 text-muted">Nothing found.</p>}
                    {visible.map((c) => {
                        const hit = query ? [...c.messages].reverse().find(matches) : undefined
                        const preview = hit ?? c.messages[c.messages.length - 1]
                        return (
                            <button key={c.person} onClick={() => setSelected(c.person)}
                                className={`flex w-full items-center gap-3 border-b border-line p-3 text-left ${c.person === selected ? 'bg-[#EAF2F0]' : ''}`}>
                                <Avatar name={c.person} />
                                <span className="min-w-0 flex-1">
                                    <span className="flex justify-between gap-2">
                                        <b>@{c.person}</b>
                                        <span className="text-sm text-muted">{shortTime(preview.sentAt)}</span>
                                    </span>
                                    <span className="block truncate text-muted">{preview.text}</span>
                                </span>
                            </button>
                        )
                    })}
                </div>
            </div>
            <div className={`${current ? 'flex' : 'hidden md:flex'} min-w-0 flex-1 flex-col bg-[#EAF2F0]`}>
                {current ? (
                    <ConversationView key={current.person} convo={current}
                        onBack={() => setSelected('')} onDelete={remove} />
                ) : (
                    <p className="m-auto p-4 text-muted">Choose a conversation</p>
                )}
            </div>
        </div>
    )
}