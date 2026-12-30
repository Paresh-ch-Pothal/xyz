import { useEffect, useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { hasRecoveryCode } from '../services/security.services'
import { colors } from '../theme'
import type { Profile } from '../types/user'
import { BottomTabs, type TabItem } from '../ui/BottomTab'
import { Card, LinkButton, MenuRow } from '../ui/components'
import { BackupScreen } from './BackupScreen'
import { ContactsScreen } from './ContactScreen'
import { HelpScreen } from './HelpScreen'
import type { Unlocked } from './KeyGateScreen'
import { ReadScreen } from './ReadScreen'
import { SecurityScreen } from './SecurityScreen'
import { SendScreen } from './SendScreen'
import { VaultScreen } from './VaultScreen'

type Tab = 'home' | 'send' | 'read' | 'vault' | 'contacts' | 'backup' | 'security' | 'help'

// The bottom menu. Backup, Security and Guide are reached from the Home screen.
const tabs: TabItem<Tab>[] = [
    { id: 'home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
    { id: 'send', label: 'Send', icon: 'paper-plane-outline', activeIcon: 'paper-plane' },
    { id: 'read', label: 'Read', icon: 'mail-open-outline', activeIcon: 'mail-open' },
    { id: 'vault', label: 'Vault', icon: 'chatbubbles-outline', activeIcon: 'chatbubbles' },
    { id: 'contacts', label: 'Contacts', icon: 'people-outline', activeIcon: 'people' },
]

// Title and short instruction shown at the top of each screen
const help: Record<Exclude<Tab, 'home' | 'vault'>, [string, string]> = {
    send: ['Send a message', 'Choose a friend, write, lock, then share it in any app.'],
    read: ['Read a message', 'Copy the message in your chat app, paste it here, then tap Unlock message.'],
    contacts: ['Contacts', 'Search a username and compare the safety number on a call.'],
    backup: ['Backup', 'Make a new backup after adding friends or reading messages.'],
    security: ['Security', 'Change your password, save a recovery code, and bring back old messages.'],
    help: ['Guide', 'Step-by-step help for everything in WrapKey.'],
}

type Props = { userId: string; profile: Profile; keys: Unlocked; shared: string; onSharedHandled: () => void }

/** The signed-in app: a bottom menu and the screen it points to. */
export function MainScreen({ userId, profile, keys, shared, onSharedHandled }: Props) {
    const [tab, setTab] = useState<Tab>('home')
    const [noRecovery, setNoRecovery] = useState(false)

    // A reminder on the Home screen until a recovery code is saved
    useEffect(() => {
        if (tab === 'home') hasRecoveryCode(userId).then((has) => setNoRecovery(!has)).catch(() => undefined)
    }, [tab, userId])

    useEffect(() => {
        if (shared) setTab('read')
    }, [shared])

    function content() {
        if (tab === 'send') return <SendScreen userId={userId} myName={profile.username} privateKey={keys.privateKey} />
        if (tab === 'read') {
            return <ReadScreen userId={userId} myName={profile.username} keys={keys}
                sharedText={shared} onSharedHandled={onSharedHandled} />
        }
        if (tab === 'contacts') return <ContactsScreen userId={userId} myKey={keys.publicKey} />
        if (tab === 'backup') return <BackupScreen userId={userId} privateKey={keys.privateKey} />
        if (tab === 'security') return <SecurityScreen userId={userId} keys={keys} />
        if (tab === 'help') return <HelpScreen />
        return (
            <View style={styles.stack}>
                {noRecovery && (
                    <Card>
                        <Text style={styles.bold}>Save a recovery code</Text>
                        <Text style={styles.text}>Without one, a forgotten password means starting over.</Text>
                        <LinkButton title="Create it now" onPress={() => setTab('security')} />
                    </Card>
                )}
                <MenuRow title="Send a message" hint="Lock it, then share it" onPress={() => setTab('send')} />
                <MenuRow title="Read a message" hint="Paste what you received" onPress={() => setTab('read')} />
                <MenuRow title="Saved messages" hint="Your private vault" onPress={() => setTab('vault')} />
                <MenuRow title="Contacts" hint="Add and check friends" onPress={() => setTab('contacts')} />
                <MenuRow title="Backup" hint="Keep your key safe" onPress={() => setTab('backup')} />
                <MenuRow title="Security" hint="Password, recovery code, old messages" onPress={() => setTab('security')} />
                <MenuRow title="Guide" hint="Step by step help" onPress={() => setTab('help')} />
                <Card>
                    <Text style={styles.bold}>How it works</Text>
                    <Text style={styles.text}>1. Add your friend. They must add you too.</Text>
                    <Text style={styles.text}>2. Write a message and lock it.</Text>
                    <Text style={styles.text}>3. Send the locked text in any chat app.</Text>
                    <Text style={styles.text}>4. Your friend pastes it in “Read a message”.</Text>
                </Card>
            </View>
        )
    }

    return (
        <>
            {tab === 'vault' ? (
                <VaultScreen userId={userId} myName={profile.username} keys={keys} />
            ) : (
                <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
                    <Text style={styles.title}>{tab === 'home' ? `Hello, @${profile.username}` : help[tab][0]}</Text>
                    {tab !== 'home' && <Text style={styles.muted}>{help[tab][1]}</Text>}
                    {content()}
                </ScrollView>
            )}
            <BottomTabs tabs={tabs} current={tab} onChange={setTab} />
        </>
    )
}

const styles = StyleSheet.create({
    body: { padding: 20, gap: 12 },
    stack: { gap: 12 },
    title: { fontSize: 24, fontWeight: '700', color: colors.text },
    muted: { fontSize: 16, color: colors.muted },
    bold: { fontSize: 16, fontWeight: '700', color: colors.text },
    text: { fontSize: 16, color: colors.muted },
})