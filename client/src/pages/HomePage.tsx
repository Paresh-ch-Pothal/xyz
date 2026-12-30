import { useEffect, useState } from 'react'
import { BackupPanel } from '../components/BackupPanel'
import { Contacts } from '../components/Contacts'
import { DecryptPanel } from '../components/DecryptPanel'
import { EncryptPanel } from '../components/EncryptPanel'
import { KeyGate } from '../components/KeyGate'
import { BottomNav, Card, MenuRow, type Screen } from '../components/Ui'
import { VaultPanel } from '../components/VaultPanel'
import { publicKeyFrom } from '../crypto/safety'
import type { Profile } from '../types/user'
import { HelpPanel } from '../components/HelpPanel'
import { hasRecoveryCode } from '../services/security.services'
import { SecurityPanel } from '../components/SecurityPanel'

// Title and short instruction shown at the top of each screen
const help: Record<Exclude<Screen, 'home'>, [string, string]> = {
    send: ['Send a message', 'Choose a friend, write, lock, then share on WhatsApp.'],
    read: ['Read a message', 'Copy the message in WhatsApp, paste it here, then tap Unlock message.'],
    vault: ['Saved messages', 'Messages you have read are kept here, locked on this device.'],
    contacts: ['Contacts', 'Search a username and compare the safety number on a call.'],
    backup: ['Backup', 'Download a new backup after adding friends or reading messages.'],
    security: ['Security', 'Change your password, save a recovery code, and bring back old messages.'],
    help: ['Guide', 'Step-by-step help for everything in WrapKey.'],

}

export function HomePage({ profile, userId }: { profile: Profile; userId: string }) {
    const [keys, setKeys] = useState<{ privateKey: string; publicKey: string }>()
    const [screen, setScreen] = useState<Screen>('home')

    const [noRecovery, setNoRecovery] = useState(false)

    useEffect(() => {
        if (keys && screen === 'home') hasRecoveryCode(userId).then((has) => setNoRecovery(!has)).catch(() => undefined)
    }, [keys, screen, userId])

    async function unlock(privateKey: string) {
        setKeys({ privateKey, publicKey: await publicKeyFrom(privateKey) })
    }

    if (!keys) {
        return (
            <div className="p-5">
                <KeyGate userId={userId} username={profile.username} serverKey={profile.publicKey} onUnlock={unlock} />
            </div>
        )
    }
    const props = { userId, myName: profile.username, privateKey: keys.privateKey }

    return (
        <div className="flex flex-1 flex-col md:flex-row-reverse">
            <section className="flex flex-1 flex-col gap-3 p-5 md:p-8">
                {screen === 'home' ? (
                    <>
                        <div className="grid gap-3 md:grid-cols-2">
                            <h2 className="text-2xl font-bold">Hello, @{profile.username}</h2>
                            {noRecovery && (
                                <Card>
                                    <h3 className="font-bold">Save a recovery code</h3>
                                    <p className="mb-2 text-muted">Without one, a forgotten password means starting over.</p>
                                    <button className="font-bold text-brand underline" onClick={() => setScreen('security')}>Create it now</button>
                                </Card>
                            )}
                            <MenuRow title="Send a message" hint="Lock it, then share it" onClick={() => setScreen('send')} />
                            <MenuRow title="Read a message" hint="Paste what you received" onClick={() => setScreen('read')} />
                            <MenuRow title="Saved messages" hint="Your private vault" onClick={() => setScreen('vault')} />
                            <MenuRow title="Contacts" hint="Add and check friends" onClick={() => setScreen('contacts')} />
                            <MenuRow title="Backup" hint="Keep your key safe" onClick={() => setScreen('backup')} />
                            <MenuRow title="Security" hint="Password, recovery code, old messages" onClick={() => setScreen('security')} />
                            <MenuRow title="Guide" hint="Step by step help" onClick={() => setScreen('help')} />

                        </div>
                        <Card>
                            <h3 className="font-bold">How it works</h3>
                            <ol className="list-decimal pl-5">
                                <li>Add your friend. They must add you too.</li>
                                <li>Write a message and lock it.</li>
                                <li>Send the locked text on WhatsApp.</li>
                                <li>Your friend pastes it in “Read a message”.</li>
                            </ol>
                        </Card>
                    </>
                ) : (
                    <>
                        <h2 className="text-2xl font-bold">{help[screen][0]}</h2>
                        <p className="text-muted">{help[screen][1]}</p>
                        <div className={`flex flex-col gap-3 ${screen === 'vault' ? 'w-full max-w-4xl' : 'max-w-xl'}`}>
                            {screen === 'send' && <EncryptPanel {...props} />}
                            {screen === 'read' && <DecryptPanel {...props} />}
                            {screen === 'vault' && <VaultPanel {...props} />}
                            {screen === 'contacts' && <Contacts userId={userId} myKey={keys.publicKey} />}
                            {screen === 'backup' && <BackupPanel {...props} />}
                            {screen === 'help' && <HelpPanel />}
                            {screen === 'security' && <SecurityPanel userId={userId} privateKey={keys.privateKey} />}
                        </div>
                    </>
                )}
            </section>
            <BottomNav current={screen} onChange={setScreen} />
        </div>
    )
}