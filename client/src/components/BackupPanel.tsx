import { useState } from 'react'
import { createBackup } from '../services/backup.services'
import { primary } from './Ui';

export function BackupPanel({ userId, privateKey }: { userId: string; privateKey: string }) {
    const [status, setStatus] = useState('')

    async function download() {
        try {
            const text = await createBackup(userId, privateKey)
            const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
            const link = document.createElement('a')
            link.href = url
            link.download = `xyz-backup-${new Date().toISOString().slice(0, 10)}.json`
            link.click()
            URL.revokeObjectURL(url)
            setStatus('Backup downloaded. Keep it in a safe place.')
        } catch (err) {
            setStatus((err as Error).message)
        }
    }

    return (
        <div className="flex flex-col gap-3">
            <p>Saves your key, contacts and messages in one locked file.</p>
            <button className={primary} onClick={download}>Download backup</button>
            {status && <p>{status}</p>}
        </div>
    )
}