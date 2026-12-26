import { useEffect, useState } from 'react'
import { encryptMessage } from '../crypto/message'
import { loadContacts } from '../storage/contact.storage'
import type { Contact } from '../types/contact'
import { field, primary, secondary, Spinner, Step } from './Ui'
import { findContact } from '../services/contact.services'

type Props = { userId: string; myName: string; privateKey: string }

export function EncryptPanel({ userId, myName, privateKey }: Props) {
    const [contacts, setContacts] = useState<Contact[]>([])
    const [to, setTo] = useState('')
    const [text, setText] = useState('')
    const [result, setResult] = useState('')
    const [status, setStatus] = useState('')
    const [busy, setBusy] = useState(false)

    useEffect(() => {
        loadContacts(userId).then(setContacts).catch(() => setStatus('Cannot read contacts'))
    }, [userId])

    // async function encrypt() {
    //     const contact = contacts.find((c) => c.username === to)
    //     if (!contact || !text.trim()) return setStatus('Choose a contact and type a message')
    //     try {
    //         setResult(await encryptMessage({
    //             text,
    //             senderId: myName,
    //             recipientId: contact.username,
    //             senderPrivateKey: privateKey,
    //             recipientPublicKey: contact.publicKey,
    //         }))
    //         setStatus('')
    //     } catch {
    //         setStatus('Could not encrypt the message')
    //     }
    // }


    async function encrypt() {
        const contact = contacts.find((c) => c.username === to)
        if (!contact || !text.trim()) return setStatus('Choose a contact and type a message')
        setBusy(true)
        setStatus('')
        try {
            // If the friend reset their keys, a message locked with the old key could never be opened
            const latest = await findContact(contact.username).catch(() => undefined)
            if (latest && latest.contact.publicKey !== contact.publicKey) {
                setResult('')
                return setStatus(
                    `@${contact.username} has a new key. Open Contacts, search @${contact.username}, ` +
                    'compare the safety number, and update the contact first.',
                )
            }
            setResult(await encryptMessage({
                text,
                senderId: myName,
                recipientId: contact.username,
                senderPrivateKey: privateKey,
                recipientPublicKey: contact.publicKey,
            }))
        } catch {
            setStatus('Could not lock the message')
        } finally {
            setBusy(false)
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

    async function share() {
        try {
            await navigator.share({ text: result })
        } catch {
            // the person closed the share menu
        }
    }

    // return (
    //     <div className="flex flex-col gap-3">
    //         <select className="rounded border p-2" value={to}
    //             onChange={(e) => { setTo(e.target.value); setResult('') }}>
    //             <option value="">Choose a contact</option>
    //             {contacts.map((c) => <option key={c.username} value={c.username}>@{c.username}</option>)}
    //         </select>
    //         <textarea className="rounded border p-2" rows={4} maxLength={2000} placeholder="Your message"
    //             value={text} onChange={(e) => { setText(e.target.value); setResult('') }} />
    //         <button className="rounded bg-black p-2 text-white" onClick={encrypt}>Encrypt</button>
    //         {result && (
    //             <>
    //                 <textarea className="rounded border p-2 text-xs" rows={5} readOnly value={result} />
    //                 <button className="rounded border p-2" onClick={copy}>Copy</button>
    //                 <a className="rounded bg-green-700 p-2 text-center text-white" target="_blank" rel="noreferrer"
    //                     href={`https://wa.me/?text=${encodeURIComponent(result)}`}>Share on WhatsApp</a>
    //             </>
    //         )}
    //         {status && <p>{status}</p>}
    //     </div>
    // )

    return (
        <div className="flex flex-col gap-6">
            <Step number={1} title="Choose a friend">
                <select className={field} aria-label="Friend" value={to}
                    onChange={(e) => { setTo(e.target.value); setResult('') }}>
                    <option value="">Choose a contact</option>
                    {contacts.map((c) => <option key={c.username} value={c.username}>@{c.username}</option>)}
                </select>
                {contacts.length === 0 && <p className="text-muted">No friends yet. Add one in Contacts.</p>}
            </Step>
            <Step number={2} title="Write your message">
                <textarea className={field} rows={4} maxLength={2000} aria-label="Your message"
                    value={text} onChange={(e) => { setText(e.target.value); setResult('') }} />
                <button className={primary} disabled={busy} onClick={encrypt}>
                    {busy ? <Spinner label="Checking..." /> : 'Lock message'}
                </button>
            </Step>
            <Step number={3} title="Send it">
                {result ? (
                    <>
                        <textarea className={`${field} text-xs`} rows={4} readOnly aria-label="Locked message"
                            value={result} />
                        {'share' in navigator && (
                            <button className={primary} onClick={share}>Share in any app</button>
                        )}
                        <a className={secondary + ' flex items-center justify-center'} target="_blank" rel="noreferrer"
                            href={`https://wa.me/?text=${encodeURIComponent(result)}`}>Share on WhatsApp</a>
                        <button className={secondary} onClick={copy}>Copy</button>
                    </>
                ) : (
                    <p className="text-muted">Your locked message will appear here.</p>
                )}
            </Step>
            {status && <p role="status">{status}</p>}
        </div>
    )
}