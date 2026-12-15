import { useEffect, useState } from 'react'
import { safetyNumber } from '../crypto/safety'

import { loadContacts, saveContacts } from '../storage/contact.storage'
import type { Contact } from '../types/contact'
import { findContact } from '../services/contact.services';
import { Card, field, primary, Spinner, Step } from './Ui';

export function Contacts({ userId, myKey }: { userId: string; myKey: string }) {
    const [contacts, setContacts] = useState<Contact[]>([])
    const [username, setUsername] = useState('')
    const [found, setFound] = useState<Contact & { number: string }>()
    const [error, setError] = useState('')
    const [searching, setSearching] = useState(false)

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
            if (saved && saved.publicKey !== contact.publicKey) {
                throw new Error('Warning: this contact’s key has changed. Do not trust it yet.')
            }
            setFound({ ...contact, number: await safetyNumber(myKey, contact.publicKey) })
        } catch (err) {
            setError((err as Error).message)
        }
        setSearching(false)
    }

    async function add() {
        if (!found) return
        const { username, publicKey } = found
        const next = [...contacts.filter((c) => c.username !== username), { username, publicKey }]
        await saveContacts(userId, next)
        setContacts(next)
        setFound(undefined)
    }

    // return (
    //     <div className="flex flex-col gap-3">
    //         <input className="rounded border p-2" placeholder="Friend's username"
    //             value={username} onChange={(e) => setUsername(e.target.value)} />
    //         <button className="rounded bg-black p-2 text-white" onClick={search}>Search</button>

    //         {found && (
    //             <div className="rounded border p-3">
    //                 <p>@{found.username}</p>
    //                 <p className="font-mono">{found.number}</p>
    //                 <p className="text-sm">Compare this number with your friend.</p>
    //                 <button className="underline" onClick={add}>It matches, add contact</button>
    //             </div>
    //         )}
    //         {error && <p className="text-red-600">{error}</p>}

    //         <h2 className="font-bold">My contacts</h2>
    //         {contacts.length === 0 && <p>No contacts yet. Search a username above.</p>}
    //         {contacts.map((c) => <p key={c.username}>@{c.username}</p>)}
    //     </div>
    // )

    return (
        <div className="flex flex-col gap-6">
            <Step number={1} title="Find your friend">
                <form className="flex flex-col gap-2" onSubmit={(e) => { e.preventDefault(); search() }}>
                    <input className={field} aria-label="Friend's username" placeholder="Friend's username"
                        value={username} onChange={(e) => setUsername(e.target.value)} />
                    <button className={primary} disabled={searching}>
                        {searching ? <Spinner label="Searching..." /> : 'Search'}
                    </button>
                </form>
                {error && <p role="alert" className="text-red-700">{error}</p>}
            </Step>
            <Step number={2} title="Check and add">
                {found ? (
                    <Card>
                        <p className="font-bold">@{found.username}</p>
                        <p className="my-2 font-mono text-lg">{found.number}</p>
                        <p className="mb-3 text-muted">Call your friend. Both screens must show the same number.</p>
                        <button className={`${primary} w-full`} onClick={add}>It matches, add contact</button>
                    </Card>
                ) : (
                    <p className="text-muted">The safety number will appear here.</p>
                )}
            </Step>
            <h3 className="text-lg font-bold">My contacts</h3>
            {contacts.length === 0 && <p className="text-muted">No contacts yet.</p>}
            {contacts.map((c) => <Card key={c.username}>@{c.username}</Card>)}
        </div>
    )
}