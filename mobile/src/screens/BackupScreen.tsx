import { File, Paths } from 'expo-file-system'
import * as Sharing from 'expo-sharing'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { createBackup } from '../services/backup.services'
import { colors } from '../theme'
import { Button, Card, ErrorText } from '../ui/components'

export function BackupScreen({ userId, privateKey }: { userId: string; privateKey: string }) {
    const [busy, setBusy] = useState(false)
    const [status, setStatus] = useState('')
    const [error, setError] = useState('')

    async function backup() {
        setError('')
        setStatus('')
        setBusy(true)
        try {
            const text = await createBackup(userId, privateKey)
            const file = new File(Paths.cache, `xyz-backup-${new Date().toISOString().slice(0, 10)}.json`)
            file.create({ overwrite: true })
            file.write(text)
            if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing is not available on this phone')
            await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Save your XYZ backup' })
            setStatus('Backup created. Keep the file somewhere safe.')
        } catch (err) {
            setError((err as Error).message)
        }
        setBusy(false)
    }

    return (
        <View style={styles.page}>
            <Card>
                <Text style={styles.text}>
                    Saves your key, contacts and messages in one locked file. You need your message password to
                    restore it. Save it to Google Drive, email it to yourself, or send it to your computer.
                </Text>
            </Card>
            <Button title="Create backup" busy={busy} busyTitle="Creating..." onPress={backup} />
            {status !== '' && <Text style={styles.text}>{status}</Text>}
            {error !== '' && <ErrorText message={error} />}
        </View>
    )
}

const styles = StyleSheet.create({
    page: { gap: 16 },
    text: { fontSize: 16, color: colors.muted },
})