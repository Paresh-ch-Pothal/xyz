import { useEffect, useState } from 'react'
import { lockPrivateKey, unlockPrivateKey } from '../crypto/keys'
import { generateKeys } from '../crypto/message'
import { loadKeys, saveKeys, type StoredKeys } from '../storage/keys.storage';
import { savePublicKey } from '../services/user.services';
import { RestoreBackup } from './RestoreBackup';


type Props = { userId: string; serverKey?: string; onUnlock: (privateKey: string) => void }

export function KeyGate({ userId, serverKey, onUnlock }: Props) {
    const [stored, setStored] = useState<StoredKeys>()
    const [loading, setLoading] = useState(true)
    const [busy, setBusy] = useState(false)
    const [passphrase, setPassphrase] = useState('')
    const [confirm, setConfirm] = useState('')
    const [error, setError] = useState('')

    useEffect(() => {
        loadKeys(userId)
            .then(setStored)
            .catch(() => setError('Cannot read browser storage'))
            .finally(() => setLoading(false))
    }, [userId])

    async function submit() {
        setError('')
        setBusy(true)
        try {
            let keys = stored
            let privateKey: string
            if (keys) {
                privateKey = await unlockPrivateKey(keys.locked, passphrase)
            } else {
                if (passphrase.length < 10) throw new Error('Use at least 10 characters')
                if (passphrase !== confirm) throw new Error('Passphrases do not match')
                const pair = await generateKeys()
                privateKey = pair.privateKey
                keys = { publicKey: pair.publicKey, locked: await lockPrivateKey(privateKey, passphrase) }
                await saveKeys(userId, keys)
                setStored(keys)
            }
            await savePublicKey(keys.publicKey) // safe to repeat
            onUnlock(privateKey)
        } catch (err) {
            setError((err as Error).message)
        }
        setBusy(false)
    }

    if (loading) return <p>Loading...</p>
    // if (!stored && serverKey) return <p>Your key is on another browser or device. Sign in there.</p>
    if (!stored && serverKey) {
        return <RestoreBackup userId={userId} serverKey={serverKey} onRestored={setStored} />
    }

    return (
        <div className="flex flex-col gap-3">
            <p>{stored ? 'Enter your passphrase' : 'Create a passphrase. It cannot be recovered.'}</p>
            <input className="rounded border p-2" type="password" placeholder="Passphrase"
                value={passphrase} onChange={(e) => setPassphrase(e.target.value)} />
            {!stored && (
                <input className="rounded border p-2" type="password" placeholder="Repeat passphrase"
                    value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            )}
            <button className="rounded bg-black p-2 text-white" disabled={busy} onClick={submit}>
                {busy ? 'Please wait...' : stored ? 'Unlock' : 'Create keys'}
            </button>
            {error && <p className="text-red-600">{error}</p>}
        </div>
    )
}