import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { lockPrivateKey, unlockPrivateKey } from '../crypto/keys'
import { generateKeys } from '../crypto/message'
import { generateRecoveryCode } from '../crypto/recovery'
import { saveRecoveryCode } from '../services/security.services'
import { savePublicKey } from '../services/user.services'
import { loadKeys, saveKeys, type StoredKeys } from '../storage/key.storage'
import { colors } from '../theme'
import { Button, Card, CheckRow, ErrorText, Field, LinkButton, PageLoader } from '../ui/components'
import { AfterResetScreen } from './AfterResetScreen'
import { ForgotPasswordScreen } from './ForgotPasswordScreen'
import { RecoveryCodeScreen } from './RecoveryCodeScreen'
import { ResetKeysScreen } from './ResetKeysScreen'
import { RestoreScreen } from './RestoreScreen'

/** The user's keys once the message password was entered. They live in memory only. */
export type Unlocked = { publicKey: string; privateKey: string }

type Props = { userId: string; username: string; serverKey?: string; onUnlock: (keys: Unlocked) => void }
type View_ = 'main' | 'forgot' | 'reset'
/** What to show after new keys were made: the recovery code, then (after a reset) a note for friends. */
type After = { keys: Unlocked; wasReset: boolean; step: 'recovery' | 'friends'; code: string }

export function KeyGateScreen({ userId, username, serverKey, onUnlock }: Props) {
    const [stored, setStored] = useState<StoredKeys>()
    const [loading, setLoading] = useState(true)
    const [busy, setBusy] = useState(false)
    const [passphrase, setPassphrase] = useState('')
    const [confirm, setConfirm] = useState('')
    const [show, setShow] = useState(false)
    const [error, setError] = useState('')
    const [view, setView] = useState<View_>('main')
    const [after, setAfter] = useState<After>()

    useEffect(() => {
        loadKeys(userId)
            .then(setStored)
            .catch(() => setError('Cannot read phone storage'))
            .finally(() => setLoading(false))
    }, [userId])

    /** New keys exist: offer a recovery code before going on. */
    async function afterNewKeys(keys: Unlocked, wasReset: boolean) {
        setAfter({ keys, wasReset, step: 'recovery', code: await generateRecoveryCode() })
    }

    function nextStep(current: After) {
        if (current.wasReset) setAfter({ ...current, step: 'friends' })
        else onUnlock(current.keys)
    }

    async function submit() {
        setError('')
        setBusy(true)
        try {
            if (stored) {
                const privateKey = await unlockPrivateKey(stored.locked, passphrase)
                await savePublicKey(stored.publicKey) // safe to repeat
                onUnlock({ publicKey: stored.publicKey, privateKey })
            } else {
                if (passphrase.length < 10) throw new Error('Use at least 10 characters')
                if (passphrase !== confirm) throw new Error('The two passwords do not match')
                const pair = await generateKeys()
                const keys = { publicKey: pair.publicKey, locked: await lockPrivateKey(pair.privateKey, passphrase) }
                await saveKeys(userId, keys)
                setStored(keys)
                await savePublicKey(keys.publicKey)
                await afterNewKeys(pair, false)
            }
        } catch (err) {
            setError((err as Error).message)
        }
        setBusy(false)
    }

    if (loading) return <PageLoader />

    if (after?.step === 'recovery') {
        return (
            <RecoveryCodeScreen
                code={after.code}
                onDone={async () => {
                    await saveRecoveryCode(userId, after.keys.privateKey, after.code)
                    nextStep(after)
                }}
                onSkip={() => nextStep(after)}
            />
        )
    }
    if (after?.step === 'friends') {
        return <AfterResetScreen username={username} onDone={() => onUnlock(after.keys)} />
    }

    if (view === 'reset') {
        return <ResetKeysScreen userId={userId} onDone={(keys) => afterNewKeys(keys, true)} onCancel={() => setView('main')} />
    }
    if (view === 'forgot') {
        return (
            <ForgotPasswordScreen userId={userId} hasRecovery={!!stored?.recovery} onDone={onUnlock}
                onStartOver={() => setView('reset')} onCancel={() => setView('main')} />
        )
    }
    if (!stored && serverKey) {
        return <RestoreScreen userId={userId} serverKey={serverKey} onRestored={setStored} onNoBackup={() => setView('reset')} />
    }

    return (
        <View style={styles.page}>
            <Text style={styles.title}>{stored ? 'Unlock your messages' : 'Create your message password'}</Text>
            <Card>
                <Text style={styles.text}>
                    {stored
                        ? 'Type the message password you created on this phone.'
                        : 'It locks your messages, like a phone PIN. Use 10 or more characters. Next you will get a recovery code, in case you ever forget it.'}
                </Text>
            </Card>
            <Field label="Message password" secureTextEntry={!show} autoCapitalize="none" autoCorrect={false}
                value={passphrase} onChangeText={setPassphrase} />
            {!stored && (
                <Field label="Type it again" secureTextEntry={!show} autoCapitalize="none" autoCorrect={false}
                    value={confirm} onChangeText={setConfirm} />
            )}
            <CheckRow label="Show password" checked={show} onChange={setShow} />
            <Button title={stored ? 'Unlock' : 'Create password'} busy={busy} busyTitle="Please wait..." onPress={submit} />
            {stored && <LinkButton title="Forgot your message password?" onPress={() => setView('forgot')} />}
            {error !== '' && <ErrorText message={error} />}
        </View>
    )
}

const styles = StyleSheet.create({
    page: { gap: 16 },
    title: { fontSize: 24, fontWeight: '700', color: colors.text },
    text: { fontSize: 16, color: colors.muted },
})