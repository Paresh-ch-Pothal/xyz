import { useState } from 'react'
import { Card, primary, secondary, Spinner } from './Ui'

type Props = {
    code: string
    continueLabel?: string
    skipLabel?: string
    onDone: () => void | Promise<void> // called after the person confirms they saved the code
    onSkip: () => void
}

/** Shows a recovery code once and makes sure the person saved it before going on. */
export function RecoveryCode({ code, continueLabel = 'Continue', skipLabel = 'Skip for now', onDone, onSkip }: Props) {
    const [saved, setSaved] = useState(false)
    const [copied, setCopied] = useState(false)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    async function copy() {
        try {
            await navigator.clipboard.writeText(code)
            setCopied(true)
        } catch {
            setCopied(false)
        }
    }

    async function confirm() {
        setError('')
        setBusy(true)
        try {
            await onDone()
        } catch {
            setError('Could not save the code. Please try again.')
            setBusy(false)
        }
    }

    return (
        <div className="mx-auto flex w-full max-w-md flex-col gap-3">
            <h2 className="text-2xl font-bold">Save your recovery code</h2>
            <Card>
                <p>
                    If you ever forget your message password, this code lets you choose a new one
                    and <b>lose nothing</b>.
                </p>
                <p aria-label="Recovery code"
                    className="my-3 break-words rounded-xl bg-[#EAF2F0] p-3 text-center font-mono text-xl font-bold">
                    {code}
                </p>
                <ul className="list-disc pl-5">
                    <li>Write it on paper, or keep it in a password manager.</li>
                    <li>You will not see it again.</li>
                    <li>Never send it to anyone. It works together with your device or your backup file.</li>
                </ul>
            </Card>
            <button type="button" className={secondary} onClick={copy}>{copied ? 'Copied' : 'Copy code'}</button>
            <label className="flex gap-2">
                <input type="checkbox" checked={saved} onChange={(e) => setSaved(e.target.checked)} />
                I have saved this code
            </label>
            <button className={primary} disabled={!saved || busy} onClick={confirm}>
                {busy ? <Spinner label="Saving..." /> : continueLabel}
            </button>
            <button type="button" className="text-left underline" disabled={busy} onClick={onSkip}>{skipLabel}</button>
            {error && <p role="alert" className="text-red-700">{error}</p>}
        </div>
    )
}