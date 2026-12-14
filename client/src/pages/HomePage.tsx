import { useState } from 'react'

import { DecryptPanel } from '../components/DecryptPanel'
import { EncryptPanel } from '../components/EncryptPanel'
import { KeyGate } from '../components/KeyGate'
import { publicKeyFrom } from '../crypto/safety'
import type { Profile } from '../types/user'
import { Contacts } from '../components/Contacts'
import { VaultPanel } from '../components/VaultPanel'
import { BackupPanel } from '../components/BackupPanel'

const tabs = ['Encrypt', 'Decrypt', 'Vault', 'Backup', 'Contacts'] as const

export function HomePage({ profile, userId }: { profile: Profile; userId: string }) {
    const [keys, setKeys] = useState<{ privateKey: string; publicKey: string }>()
    const [tab, setTab] = useState<(typeof tabs)[number]>('Encrypt')

    async function unlock(privateKey: string) {
        setKeys({ privateKey, publicKey: await publicKeyFrom(privateKey) })
    }

    if (!keys) {
        return <KeyGate userId={userId} serverKey={profile.publicKey} onUnlock={unlock} />
    }
    const props = { userId, myName: profile.username, privateKey: keys.privateKey }
    return (
        <>
            <p>Welcome, @{profile.username}</p>
            <nav className="flex gap-4">
                {tabs.map((name) => (
                    <button key={name} className={tab === name ? 'font-bold underline' : ''}
                        onClick={() => setTab(name)}>{name}</button>
                ))}
            </nav>
            {tab === 'Encrypt' && <EncryptPanel {...props} />}
            {tab === 'Decrypt' && <DecryptPanel {...props} />}
            {tab === 'Vault' && <VaultPanel {...props} />}
            {tab === 'Backup' && <BackupPanel {...props} />}
            {tab === 'Contacts' && <Contacts userId={userId} myKey={keys.publicKey} />}
        </>
    )
}