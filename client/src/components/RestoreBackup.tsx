import { useState } from 'react'
import { restoreBackup } from '../services/backup.services'
import type { StoredKeys } from '../storage/keys.storage'
import { field, primary, Spinner } from './Ui';

type Props = {
    userId: string
    serverKey: string
    onRestored: (keys: StoredKeys) => void
    onNoBackup: () => void
}


export function RestoreBackup({ userId, serverKey, onRestored, onNoBackup }: Props) {
    const [file, setFile] = useState<File>()
    const [passphrase, setPassphrase] = useState('')
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)

    async function restore() {
        if (!file) return setError('Choose your backup file')
        setError('')
        setBusy(true)
        try {
            onRestored(await restoreBackup(userId, serverKey, await file.text(), passphrase))
        } catch (err) {
            setError((err as Error).message)
            setBusy(false)
        }
    }

    return (
        <div className="flex flex-col gap-3">
            <p>Your key is not in this browser. Restore it from your backup file.</p>
            <input type="file" accept=".json" onChange={(e) => setFile(e.target.files?.[0])} />
            <input className={field} type="password" placeholder="Message password or recovery code"
                value={passphrase} onChange={(e) => setPassphrase(e.target.value)} />
            <button className={primary} disabled={busy} onClick={restore}>
                {busy ? <Spinner label="Restoring..." /> : 'Restore'}
            </button>
            <button type="button" className="text-left underline" onClick={onNoBackup}>
                I don’t have a backup file
            </button>
            {error && <p className="text-red-600">{error}</p>}
        </div>
    )
}