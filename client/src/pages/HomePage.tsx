import { useState } from 'react'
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

// Title and short instruction shown at the top of each screen
const help: Record<Exclude<Screen, 'home'>, [string, string]> = {
    send: ['Send a message', 'Choose a friend, write, lock, then share on WhatsApp.'],
    read: ['Read a message', 'Copy the message in WhatsApp, paste it here, then tap Unlock message.'],
    vault: ['Saved messages', 'Messages you have read are kept here, locked on this device.'],
    contacts: ['Contacts', 'Search a username and compare the safety number on a call.'],
    backup: ['Backup', 'Download a new backup after adding friends or reading messages.'],
    help: ['Help', 'Answers to common questions.'],
}

export function HomePage({ profile, userId }: { profile: Profile; userId: string }) {
    const [keys, setKeys] = useState<{ privateKey: string; publicKey: string }>()
    const [screen, setScreen] = useState<Screen>('home')

    async function unlock(privateKey: string) {
        setKeys({ privateKey, publicKey: await publicKeyFrom(privateKey) })
    }

    if (!keys) {
        return (
            <div className="p-5">
                <KeyGate userId={userId} serverKey={profile.publicKey} onUnlock={unlock} />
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
                            <MenuRow title="Send a message" hint="Lock it, then share it" onClick={() => setScreen('send')} />
                            <MenuRow title="Read a message" hint="Paste what you received" onClick={() => setScreen('read')} />
                            <MenuRow title="Saved messages" hint="Your private vault" onClick={() => setScreen('vault')} />
                            <MenuRow title="Contacts" hint="Add and check friends" onClick={() => setScreen('contacts')} />
                            <MenuRow title="Backup" hint="Keep your key safe" onClick={() => setScreen('backup')} />
                            <MenuRow title="Help" hint="How everything works" onClick={() => setScreen('help')} />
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
                        </div>
                    </>
                )}
            </section>
            <BottomNav current={screen} onChange={setScreen} />
        </div>
    )
}