import { useEffect, useState, type ReactNode } from 'react'
import { generateRecoveryCode } from '../crypto/recovery'
import { importArchive, listArchives, removeArchive, type ArchiveInfo } from '../services/archive.services'
import { changePassword, hasRecoveryCode, saveRecoveryCode } from '../services/security.services'
import { RecoveryCode } from './RecoveryCode'
import { Card, field, primary, secondary, Spinner } from './Ui'

type Props = { userId: string; privateKey: string }

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <Card>
            <h3 className="text-lg font-bold">{title}</h3>
            <div className="mt-2 flex flex-col gap-3">{children}</div>
        </Card>
    )
}

function ChangePassword({ userId }: { userId: string }) {
    const [oldPassword, setOldPassword] = useState('')
    const [password, setPassword] = useState('')
    const [confirm, setConfirm] = useState('')
    const [busy, setBusy] = useState(false)
    const [note, setNote] = useState('')
    const [error, setError] = useState('')

    async function submit() {
        setError('')
        setNote('')
        if (password.length < 10) return setError('Use at least 10 characters')
        if (password !== confirm) return setError('The two new passwords do not match')
        setBusy(true)
        try {
            await changePassword(userId, oldPassword, password)
            setOldPassword('')
            setPassword('')
            setConfirm('')
            setNote('Password changed. Your messages, friends and keys stay exactly as they were.')
        } catch (err) {
            setError((err as Error).message)
        }
        setBusy(false)
    }

    return (
        <Section title="Change your message password">
            <p className="text-muted">Use this when you know your current password. Nothing is lost.</p>
            <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); submit() }}>
                <input className={field} type="password" placeholder="Current password" aria-label="Current password"
                    value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} />
                <input className={field} type="password" placeholder="New password" aria-label="New password"
                    value={password} onChange={(e) => setPassword(e.target.value)} />
                <input className={field} type="password" placeholder="Type the new password again"
                    aria-label="Type the new password again" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
                <button className={primary} disabled={busy}>
                    {busy ? <Spinner label="Please wait..." /> : 'Change password'}
                </button>
            </form>
            {note && <p role="status" className="text-brand">{note}</p>}
            {error && <p role="alert" className="text-red-700">{error}</p>}
        </Section>
    )
}

function RecoverySection({ userId, privateKey }: Props) {
    const [has, setHas] = useState<boolean>()
    const [code, setCode] = useState('')
    const [note, setNote] = useState('')

    useEffect(() => {
        hasRecoveryCode(userId).then(setHas).catch(() => setHas(false))
    }, [userId])

    if (code) {
        return (
            <RecoveryCode
                code={code}
                continueLabel="Activate this code"
                skipLabel="Cancel"
                onDone={async () => {
                    await saveRecoveryCode(userId, privateKey, code)
                    setHas(true)
                    setCode('')
                    setNote('Recovery code saved. Keep it safe.')
                }}
                onSkip={() => setCode('')}
            />
        )
    }

    return (
        <Section title="Recovery code">
            <p className="text-muted">
                {has
                    ? 'You have a recovery code. If you forget your password, it lets you set a new one without losing anything.'
                    : 'You do not have a recovery code yet. Without one, a forgotten password means starting over.'}
            </p>
            <button className={has ? secondary : primary}
                onClick={async () => { setNote(''); setCode(await generateRecoveryCode()) }}>
                {has ? 'Create a new recovery code' : 'Create a recovery code'}
            </button>
            {has && <p className="text-muted">Creating a new code makes the old one stop working.</p>}
            {note && <p role="status" className="text-brand">{note}</p>}
        </Section>
    )
}

function ArchiveSection({ userId, privateKey }: Props) {
    const [archives, setArchives] = useState<ArchiveInfo[]>([])
    const [secrets, setSecrets] = useState<Record<string, string>>({})
    const [busyId, setBusyId] = useState('')
    const [note, setNote] = useState('')
    const [error, setError] = useState('')

    const reload = () => listArchives(userId).then(setArchives).catch(() => setError('Cannot read old messages'))
    useEffect(() => {
        void reload()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userId])

    async function bringBack(archive: ArchiveInfo) {
        setError('')
        setNote('')
        setBusyId(archive.id)
        try {
            const count = await importArchive(userId, archive.id, secrets[archive.id] ?? '', privateKey)
            setNote(`${count} old message${count === 1 ? '' : 's'} brought back. Find them in your Vault.`)
            await reload()
        } catch (err) {
            setError((err as Error).message)
        }
        setBusyId('')
    }

    async function remove(archive: ArchiveInfo) {
        if (!confirm('Delete these old messages forever?')) return
        await removeArchive(archive.id)
        await reload()
    }

    if (archives.length === 0 && !note) return null
    return (
        <Section title="Old messages">
            <p className="text-muted">
                Messages from before you started over are kept locked. Type your old message password or old
                recovery code to bring them back into your Vault.
            </p>
            {archives.map((a) => (
                <div key={a.id} className="flex flex-col gap-2 rounded-xl border border-line p-3">
                    <p className="font-bold">
                        {a.count} message{a.count === 1 ? '' : 's'} · saved {new Date(a.createdAt).toLocaleDateString()}
                    </p>
                    <input className={field} type="password" placeholder="Old password or old recovery code"
                        aria-label="Old password or old recovery code" value={secrets[a.id] ?? ''}
                        onChange={(e) => setSecrets({ ...secrets, [a.id]: e.target.value })} />
                    <button className={primary} disabled={busyId === a.id} onClick={() => bringBack(a)}>
                        {busyId === a.id ? <Spinner label="Opening..." /> : 'Bring messages back'}
                    </button>
                    <button className="text-left text-red-700 underline" onClick={() => remove(a)}>Delete forever</button>
                </div>
            ))}
            {note && <p role="status" className="text-brand">{note}</p>}
            {error && <p role="alert" className="text-red-700">{error}</p>}
        </Section>
    )
}

export function SecurityPanel({ userId, privateKey }: Props) {
    return (
        <div className="flex flex-col gap-4">
            <ChangePassword userId={userId} />
            <RecoverySection userId={userId} privateKey={privateKey} />
            <ArchiveSection userId={userId} privateKey={privateKey} />
        </div>
    )
}