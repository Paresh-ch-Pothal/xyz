import { useEffect, useState } from 'react'
import { safetyNumber } from '../crypto/safety'

import { loadContacts, saveContacts } from '../storage/contact.storage'
import type { Contact } from '../types/contact'
import { findContact } from '../services/contact.services';

export function Contacts({ userId, myKey }: { userId: string; myKey: string }) {
    const [contacts, setContacts] = useState<Contact[]>([])
    const [username, setUsername] = useState('')
    const [found, setFound] = useState<Contact & { number: string }>()
    const [error, setError] = useState('')

    useEffect(() => {
        loadContacts(userId).then(setContacts).catch(() => setError('Cannot read contacts'))
    }, [userId])

    async function search() {
        setError('')
        setFound(undefined)
        try {
            const { contact } = await findContact(username.trim().toLowerCase())
            const saved = contacts.find((c) => c.username === contact.username)
            if (saved && saved.publicKey !== contact.publicKey) {
                throw new Error('Warning: this contact’s key has changed. Do not trust it yet.')
            }
            setFound({ ...contact, number: await safetyNumber(myKey, contact.publicKey) })
        } catch (err) {
            setError((err as Error).message)
        }
    }

    async function add() {
        if (!found) return
        const { username, publicKey } = found
        const next = [...contacts.filter((c) => c.username !== username), { username, publicKey }]
        await saveContacts(userId, next)
        setContacts(next)
        setFound(undefined)
    }

    return (
        <div className="flex flex-col gap-3">
            <input className="rounded border p-2" placeholder="Friend's username"
                value={username} onChange={(e) => setUsername(e.target.value)} />
            <button className="rounded bg-black p-2 text-white" onClick={search}>Search</button>

            {found && (
                <div className="rounded border p-3">
                    <p>@{found.username}</p>
                    <p className="font-mono">{found.number}</p>
                    <p className="text-sm">Compare this number with your friend.</p>
                    <button className="underline" onClick={add}>It matches, add contact</button>
                </div>
            )}
            {error && <p className="text-red-600">{error}</p>}

            <h2 className="font-bold">My contacts</h2>
            {contacts.length === 0 && <p>No contacts yet. Search a username above.</p>}
            {contacts.map((c) => <p key={c.username}>@{c.username}</p>)}
        </div>
    )
}