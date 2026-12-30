import { useEffect, useState } from 'react'
import { Alert, StyleSheet, Text, View } from 'react-native'
import { generateRecoveryCode } from '../crypto/recovery'
import { importArchive, listArchives, removeArchive, type ArchiveInfo } from '../services/archive.services'
import {
    confirmWithBiometrics, loadLockSettings, lockAvailability, saveLockSettings, TIMEOUTS,
    type Availability, type LockSettings,
} from '../services/lock.services'
import { changePassword, hasRecoveryCode, saveRecoveryCode } from '../services/security.services'
import type { Keys } from '../services/vault.services'
import { colors } from '../theme'
import { Button, Chip, ErrorText, Field, LinkButton, Section } from '../ui/components'
import { RecoveryCodeScreen } from './RecoveryCodeScreen'

type Props = { userId: string; keys: Keys }

function AppLockSection({ userId }: { userId: string }) {
    const [settings, setSettings] = useState<LockSettings>()
    const [availability, setAvailability] = useState<Availability>()
    const [error, setError] = useState('')

    useEffect(() => {
        loadLockSettings(userId).then(setSettings).catch(() => undefined)
        lockAvailability().then(setAvailability).catch(() => setAvailability('no-hardware'))
    }, [userId])

    async function change(next: LockSettings) {
        await saveLockSettings(userId, next)
        setSettings(next)
    }

    async function toggle() {
        if (!settings) return
        setError('')
        if (availability === 'no-hardware') return setError('This phone has no fingerprint or face sensor.')
        if (availability === 'not-enrolled') return setError('First set up a fingerprint or face unlock in your phone’s settings.')
        const ok = await confirmWithBiometrics(settings.enabled ? 'Turn off the app lock' : 'Turn on the app lock')
        if (!ok) return setError('Not confirmed, so nothing was changed.')
        await change({ ...settings, enabled: !settings.enabled })
    }

    if (!settings) return null
    return (
        <Section title="App lock">
            <Text style={styles.muted}>
                When you leave WrapKey and come back after a while, it asks for your fingerprint or face first.
                This protects you if someone picks up your phone while WrapKey is open.
            </Text>
            <Button title={settings.enabled ? 'Turn off the app lock' : 'Turn on the app lock'}
                variant={settings.enabled ? 'outline' : 'primary'} onPress={toggle} />
            {settings.enabled && (
                <>
                    <Text style={styles.bold}>Lock after being away for</Text>
                    <View style={styles.chips}>
                        {TIMEOUTS.map(([seconds, label]) => (
                            <Chip key={seconds} label={label} selected={settings.timeoutSec === seconds}
                                onPress={() => change({ ...settings, timeoutSec: seconds })} />
                        ))}
                    </View>
                </>
            )}
            {error !== '' && <ErrorText message={error} />}
        </Section>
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
            <Text style={styles.muted}>Use this when you know your current password. Nothing is lost.</Text>
            <Field label="Current password" secureTextEntry autoCapitalize="none" autoCorrect={false}
                value={oldPassword} onChangeText={setOldPassword} />
            <Field label="New password" secureTextEntry autoCapitalize="none" autoCorrect={false}
                value={password} onChangeText={setPassword} />
            <Field label="Type the new password again" secureTextEntry autoCapitalize="none" autoCorrect={false}
                value={confirm} onChangeText={setConfirm} />
            <Button title="Change password" busy={busy} busyTitle="Please wait..." onPress={submit} />
            {note !== '' && <Text style={styles.good}>{note}</Text>}
            {error !== '' && <ErrorText message={error} />}
        </Section>
    )
}

function RecoverySection({ userId, onCode }: { userId: string; onCode: (code: string) => void }) {
    const [has, setHas] = useState<boolean>()
    const [note, setNote] = useState('')

    useEffect(() => {
        hasRecoveryCode(userId).then(setHas).catch(() => setHas(false))
    }, [userId, note])

    async function start() {
        setNote('')
        onCode(await generateRecoveryCode())
    }

    return (
        <Section title="Recovery code">
            <Text style={styles.muted}>
                {has
                    ? 'You have a recovery code. If you forget your password, it lets you set a new one without losing anything.'
                    : 'You do not have a recovery code yet. Without one, a forgotten password means starting over.'}
            </Text>
            <Button title={has ? 'Create a new recovery code' : 'Create a recovery code'} variant={has ? 'outline' : 'primary'}
                onPress={start} />
            {has && <Text style={styles.muted}>Creating a new code makes the old one stop working.</Text>}
            {note !== '' && <Text style={styles.good}>{note}</Text>}
        </Section>
    )
}

function ArchiveSection({ userId, keys }: Props) {
    const [archives, setArchives] = useState<ArchiveInfo[]>([])
    const [secrets, setSecrets] = useState<Record<string, string>>({})
    const [busyId, setBusyId] = useState('')
    const [note, setNote] = useState('')
    const [error, setError] = useState('')

    const reload = () => listArchives(userId).then(setArchives).catch(() => setError('Cannot read old messages'))
    useEffect(() => {
        void reload()
    }, [userId])

    async function bringBack(archive: ArchiveInfo) {
        setError('')
        setNote('')
        setBusyId(archive.id)
        try {
            const count = await importArchive(userId, archive.id, secrets[archive.id] ?? '', keys)
            setNote(`${count} old message${count === 1 ? '' : 's'} brought back. Find them in your Vault.`)
            await reload()
        } catch (err) {
            setError((err as Error).message)
        }
        setBusyId('')
    }

    function remove(archive: ArchiveInfo) {
        Alert.alert('Delete these old messages forever?', 'This cannot be undone.', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    await removeArchive(archive.id)
                    await reload()
                },
            },
        ])
    }

    if (archives.length === 0 && !note) return null
    return (
        <Section title="Old messages">
            <Text style={styles.muted}>
                Messages from before you started over are kept locked. Type your old message password or old recovery
                code to bring them back into your Vault.
            </Text>
            {archives.map((a) => (
                <View key={a.id} style={styles.archive}>
                    <Text style={styles.bold}>
                        {a.count} message{a.count === 1 ? '' : 's'} · saved {new Date(a.createdAt).toLocaleDateString()}
                    </Text>
                    <Field label="Old password or old recovery code" secureTextEntry autoCapitalize="none" autoCorrect={false}
                        value={secrets[a.id] ?? ''} onChangeText={(t) => setSecrets({ ...secrets, [a.id]: t })} />
                    <Button title="Bring messages back" busy={busyId === a.id} busyTitle="Opening..." onPress={() => bringBack(a)} />
                    <LinkButton title="Delete forever" onPress={() => remove(a)} />
                </View>
            ))}
            {note !== '' && <Text style={styles.good}>{note}</Text>}
            {error !== '' && <ErrorText message={error} />}
        </Section>
    )
}

export function SecurityScreen({ userId, keys }: Props) {
    const [code, setCode] = useState('')
    const [saved, setSaved] = useState(0)

    if (code) {
        return (
            <RecoveryCodeScreen
                code={code}
                continueLabel="Activate this code"
                skipLabel="Cancel"
                onDone={async () => {
                    await saveRecoveryCode(userId, keys.privateKey, code)
                    setCode('')
                    setSaved((n) => n + 1)
                }}
                onSkip={() => setCode('')}
            />
        )
    }

    return (
        <View style={styles.page} key={saved}>
            <AppLockSection userId={userId} />
            <ChangePassword userId={userId} />
            <RecoverySection userId={userId} onCode={setCode} />
            <ArchiveSection userId={userId} keys={keys} />
        </View>
    )
}

const styles = StyleSheet.create({
    page: { gap: 16 },
    muted: { fontSize: 15, color: colors.muted },
    good: { fontSize: 15, color: colors.brand },
    bold: { fontSize: 16, fontWeight: '700', color: colors.text },
    archive: { gap: 10, borderWidth: 1, borderColor: colors.line, borderRadius: 12, padding: 12 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
})