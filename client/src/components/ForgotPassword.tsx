import { useState } from 'react'
import { resetPasswordWithCode } from '../services/security.services'
import { Card, field, primary, secondary, Spinner } from './Ui'

type Props = {
    userId: string
    hasRecovery: boolean
    onDone: (privateKey: string) => void
    onStartOver: () => void
    onCancel: () => void
}

export function ForgotPassword({ userId, hasRecovery, onDone, onStartOver, onCancel }: Props) {
    const [code, setCode] = useState('')
    const [password, setPassword] = useState('')
    const [confirm, setConfirm] = useState('')
    const [show, setShow] = useState(false)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    async function submit() {
        setError('')
        if (password.length < 10) return setError('Use at least 10 characters')
        if (password !== confirm) return setError('The two passwords do not match')
        setBusy(true)
        try {
            onDone(await resetPasswordWithCode(userId, code, password))
        } catch (err) {
            setError((err as Error).message)
            setBusy(false)
        }
    }

    if (!hasRecovery) {
        return (
            <div className="mx-auto flex w-full max-w-md flex-col gap-3">
                <h2 className="text-2xl font-bold">Forgot your message password?</h2>
                <Card>
                    <p>
                        No recovery code was saved on this device, so the password cannot be recovered.
                    </p>
                    <p className="mt-2">
                        You can start over with new keys. Your old messages stay locked on this device, and you can bring
                        them back later if you remember the old password.
                    </p>
                </Card>
                <button className={primary} onClick={onStartOver}>Start over with new keys</button>
                <button className={secondary} onClick={onCancel}>Back</button>
            </div>
        )
    }

    return (
        <form className="mx-auto flex w-full max-w-md flex-col gap-3"
            onSubmit={(e) => { e.preventDefault(); submit() }}>
            <h2 className="text-2xl font-bold">Forgot your message password?</h2>
            <Card>Type your recovery code and choose a new password. Nothing will be lost.</Card>
            <input className={field} placeholder="Recovery code" aria-label="Recovery code" autoCapitalize="characters"
                value={code} onChange={(e) => setCode(e.target.value)} />
            <input className={field} type={show ? 'text' : 'password'} placeholder="New message password"
                aria-label="New message password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <input className={field} type={show ? 'text' : 'password'} placeholder="Type it again"
                aria-label="Type it again" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            <label className="flex gap-2">
                <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
                Show password
            </label>
            <button className={primary} disabled={busy}>
                {busy ? <Spinner label="Please wait..." /> : 'Set new password'}
            </button>
            <button type="button" className="text-left underline" onClick={onStartOver}>
                I don’t have my recovery code
            </button>
            <button type="button" className={secondary} disabled={busy} onClick={onCancel}>Back</button>
            {error && <p role="alert" className="text-red-700">{error}</p>}
        </form>
    )
}