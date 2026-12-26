import { useEffect, useState } from 'react'
import { lockPrivateKey, unlockPrivateKey } from '../crypto/keys'
import { generateKeys } from '../crypto/message'
import { generateRecoveryCode } from '../crypto/recovery'
import { saveRecoveryCode } from '../services/security.services'
import { savePublicKey } from '../services/user.services'
import { loadKeys, saveKeys, type StoredKeys } from '../storage/keys.storage'
import { AfterReset } from './AfterReset'
import { ForgotPassword } from './ForgotPassword'
import { RecoveryCode } from './RecoveryCode'
import { ResetKeys } from './ResetKeys'
import { RestoreBackup } from './RestoreBackup'
import { Card, field, primary, Spinner } from './Ui'

type Props = { userId: string; username: string; serverKey?: string; onUnlock: (privateKey: string) => void }
type View = 'main' | 'forgot' | 'reset'
/** What to show after new keys were made: the recovery code, then (after a reset) a note for friends. */
type After = { privateKey: string; wasReset: boolean; step: 'recovery' | 'friends'; code: string }

export function KeyGate({ userId, username, serverKey, onUnlock }: Props) {
    const [stored, setStored] = useState<StoredKeys>()
    const [loading, setLoading] = useState(true)
    const [busy, setBusy] = useState(false)
    const [passphrase, setPassphrase] = useState('')
    const [confirm, setConfirm] = useState('')
    const [show, setShow] = useState(false)
    const [error, setError] = useState('')
    const [view, setView] = useState<View>('main')
    const [after, setAfter] = useState<After>()

    useEffect(() => {
        loadKeys(userId)
            .then(setStored)
            .catch(() => setError('Cannot read browser storage'))
            .finally(() => setLoading(false))
    }, [userId])

    /** New keys exist: offer a recovery code before going on. */
    async function afterNewKeys(privateKey: string, wasReset: boolean) {
        setAfter({ privateKey, wasReset, step: 'recovery', code: await generateRecoveryCode() })
    }

    function nextStep(current: After) {
        if (current.wasReset) setAfter({ ...current, step: 'friends' })
        else onUnlock(current.privateKey)
    }

    async function submit() {
        setError('')
        setBusy(true)
        try {
            if (stored) {
                const privateKey = await unlockPrivateKey(stored.locked, passphrase)
                await savePublicKey(stored.publicKey) // safe to repeat
                onUnlock(privateKey)
            } else {
                if (passphrase.length < 10) throw new Error('Use at least 10 characters')
                if (passphrase !== confirm) throw new Error('The two passwords do not match')
                const pair = await generateKeys()
                const keys = { publicKey: pair.publicKey, locked: await lockPrivateKey(pair.privateKey, passphrase) }
                await saveKeys(userId, keys)
                setStored(keys)
                await savePublicKey(keys.publicKey)
                await afterNewKeys(pair.privateKey, false)
            }
        } catch (err) {
            setError((err as Error).message)
        }
        setBusy(false)
    }

    if (loading) return <Spinner label="Loading..." />

    if (after?.step === 'recovery') {
        return (
            <RecoveryCode
                code={after.code}
                onDone={async () => {
                    await saveRecoveryCode(userId, after.privateKey, after.code)
                    nextStep(after)
                }}
                onSkip={() => nextStep(after)}
            />
        )
    }
    if (after?.step === 'friends') {
        return <AfterReset username={username} onDone={() => onUnlock(after.privateKey)} />
    }

    if (view === 'reset') {
        return (
            <ResetKeys userId={userId} onDone={(privateKey) => afterNewKeys(privateKey, true)}
                onCancel={() => setView('main')} />
        )
    }
    if (view === 'forgot') {
        return (
            <ForgotPassword userId={userId} hasRecovery={!!stored?.recovery} onDone={onUnlock}
                onStartOver={() => setView('reset')} onCancel={() => setView('main')} />
        )
    }
    if (!stored && serverKey) {
        return (
            <RestoreBackup userId={userId} serverKey={serverKey} onRestored={setStored}
                onNoBackup={() => setView('reset')} />
        )
    }

    return (
        <form className="mx-auto flex w-full max-w-md flex-col gap-3"
            onSubmit={(e) => { e.preventDefault(); submit() }}>
            <h2 className="text-2xl font-bold">
                {stored ? 'Unlock your messages' : 'Create your message password'}
            </h2>
            <Card>
                {stored
                    ? 'Type the message password you created on this device.'
                    : 'It locks your messages, like a phone PIN. Use 10 or more characters. Next you will get a recovery code, in case you ever forget it.'}
            </Card>
            <input className={field} type={show ? 'text' : 'password'} placeholder="Message password"
                aria-label="Message password" value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)} />
            {!stored && (
                <input className={field} type={show ? 'text' : 'password'} placeholder="Type it again"
                    aria-label="Type it again" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            )}
            <label className="flex gap-2">
                <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
                Show password
            </label>
            <button className={primary} disabled={busy}>
                {busy ? <Spinner label="Please wait..." /> : stored ? 'Unlock' : 'Create password'}
            </button>
            {stored && (
                <button type="button" className="text-left underline" onClick={() => setView('forgot')}>
                    Forgot your message password?
                </button>
            )}
            {error && <p role="alert" className="text-red-700">{error}</p>}
        </form>
    )
}