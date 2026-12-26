import { useState } from 'react'
import { confirmItsYou, resetKeys } from '../services/reset.services'
import { Card, field, primary, secondary, Spinner } from './Ui'

type Props = { userId: string; onDone: (privateKey: string) => void; onCancel: () => void }

function friendly(err: unknown) {
    const code = (err as { code?: string }).code
    if (code?.startsWith('auth/')) return 'Google sign-in did not finish. Please try again.'
    return (err as Error).message
}

export function ResetKeys({ userId, onDone, onCancel }: Props) {
    const [understood, setUnderstood] = useState(false)
    const [password, setPassword] = useState('')
    const [confirm, setConfirm] = useState('')
    const [show, setShow] = useState(false)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    async function reset() {
        setError('')
        if (!understood) return setError('Tick the box to confirm that you understand')
        if (password.length < 10) return setError('Use at least 10 characters')
        if (password !== confirm) return setError('The two passwords do not match')
        setBusy(true)
        try {
            await confirmItsYou()
            onDone(await resetKeys(userId, password))
        } catch (err) {
            setError(friendly(err))
            setBusy(false)
        }
    }

    return (
        <form className="mx-auto flex w-full max-w-md flex-col gap-3"
            onSubmit={(e) => { e.preventDefault(); reset() }}>
            <h2 className="text-2xl font-bold">Start over with new keys</h2>
            <Card>
                <p className="font-bold">Please read this first</p>
                <ul className="list-disc pl-5">
                    <li>Your old saved messages stay locked on this device. You can bring them back later if you remember your old password or old recovery code.</li>
                    <li>Messages friends already sent to your old key cannot be read.</li>
                    <li>Your friends will see a “key changed” warning. They must compare the new safety number with you.</li>
                    <li>This cannot be undone.</li>
                </ul>
                <p className="mt-2 text-muted">If you have a backup file or a recovery code, go back and use that instead. You will lose nothing.</p>
            </Card>
            <label className="flex gap-2">
                <input type="checkbox" checked={understood} onChange={(e) => setUnderstood(e.target.checked)} />
                I understand
            </label>
            <input className={field} type={show ? 'text' : 'password'} placeholder="New message password"
                aria-label="New message password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <input className={field} type={show ? 'text' : 'password'} placeholder="Type it again"
                aria-label="Type it again" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            <label className="flex gap-2">
                <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
                Show password
            </label>
            <p className="text-muted">Google will ask you to sign in once more, to prove it is really you.</p>
            <button className={primary} disabled={busy}>
                {busy ? <Spinner label="Please wait..." /> : 'Reset my keys'}
            </button>
            <button type="button" className={secondary} disabled={busy} onClick={onCancel}>Cancel</button>
            {error && <p role="alert" className="text-red-700">{error}</p>}
        </form>
    )
}