import * as DocumentPicker from 'expo-document-picker'
import { File } from 'expo-file-system'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { restoreBackup } from '../services/backup.services'
import type { StoredKeys } from '../storage/key.storage'
import { colors } from '../theme'
import { Button, Card, ErrorText, Field, LinkButton } from '../ui/components'

type Props = {
    userId: string
    serverKey: string
    onRestored: (keys: StoredKeys) => void
    onNoBackup: () => void
}

export function RestoreScreen({ userId, serverKey, onRestored, onNoBackup }: Props) {

    const [fileName, setFileName] = useState('')
    const [fileUri, setFileUri] = useState('')
    const [passphrase, setPassphrase] = useState('')
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    async function choose() {
        setError('')
        const result = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true })
        if (result.canceled) return
        setFileName(result.assets[0].name)
        setFileUri(result.assets[0].uri)
    }

    async function restore() {
        if (!fileUri) return setError('Choose your backup file first')
        setError('')
        setBusy(true)
        try {
            const text = await new File(fileUri).text()
            onRestored(await restoreBackup(userId, serverKey, text, passphrase))
        } catch (err) {
            setError((err as Error).message)
            setBusy(false)
        }
    }

    return (
        <View style={styles.page}>
            <Text style={styles.title}>Restore your keys</Text>
            <Card>
                <Text style={styles.text}>
                    Your key is not on this phone yet. Download a backup on the website (Backup tab), send the file
                    to this phone, then choose it here.
                </Text>
            </Card>
            <Button title={fileName ? `File: ${fileName}` : 'Choose backup file'} variant="outline" onPress={choose} />
            <Field label="Message password or recovery code" secureTextEntry autoCapitalize="none" autoCorrect={false}
                value={passphrase} onChangeText={setPassphrase} />

            <Button title="Restore" busy={busy} busyTitle="Restoring..." onPress={restore} />
            <LinkButton title="I don’t have a backup file" onPress={onNoBackup} />
            {error !== '' && <ErrorText message={error} />}
        </View>
    )
}

const styles = StyleSheet.create({
    page: { gap: 16 },
    title: { fontSize: 24, fontWeight: '700', color: colors.text },
    text: { fontSize: 16, color: colors.muted },
})