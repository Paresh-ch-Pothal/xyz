import { useEffect, useState } from 'react'
import { safetyNumber } from '../crypto/safety'
import { findContact } from '../services/contact.services'
import { loadContacts, saveContacts } from '../storage/contact.storage'
import type { Contact } from '../types/contact'
import { Card, field, primary, Spinner, Step } from './Ui'

type Found = Contact & { number: string; changed: boolean; resetAt?: string }

export function Contacts({ userId, myKey }: { userId: string; myKey: string }) {
    const [contacts, setContacts] = useState<Contact[]>([])
    const [username, setUsername] = useState('')
    const [found, setFound] = useState<Found>()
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
        const { username, publicKey } = found
        const next = [...contacts.filter((c) => c.username !== username), { username, publicKey }]
        await saveContacts(userId, next)
        setContacts(next)
        setFound(undefined)
    }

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
                        {found.changed && (
                            <p role="alert" className="my-2 font-bold text-red-700">
                                Warning: this key has changed
                                {found.resetAt ? ` (reset on ${new Date(found.resetAt).toLocaleDateString()})` : ''}.
                                It happens when someone forgets their password or changes device, but it could also be someone pretending.
                            </p>
                        )}
                        <p className="my-2 font-mono text-lg">{found.number}</p>
                        <p className="mb-3 text-muted">
                            {found.changed
                                ? 'Call your friend. Only continue if both screens show this same new number.'
                                : 'Call your friend. Both screens must show the same number.'}
                        </p>
                        <button className={`${primary} w-full`} onClick={add}>
                            {found.changed ? 'The new number matches, update contact' : 'It matches, add contact'}
                        </button>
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