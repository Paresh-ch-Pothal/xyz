import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { registerUser } from '../services/user.services'
import { colors } from '../theme'
import type { Profile } from '../types/user'
import { Button, ErrorText, Field } from '../ui/components'

export function RegisterScreen({ onDone }: { onDone: (profile: Profile) => void }) {
    const [username, setUsername] = useState('')
    const [phone, setPhone] = useState('')
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    async function submit() {
        setError('')
        setBusy(true)
        try {
            onDone((await registerUser(username, phone)).user)
        } catch (err) {
            setError((err as Error).message)
            setBusy(false)
        }
    }

    return (
        <View style={styles.page}>
            <Text style={styles.title}>Create your profile</Text>
            <Field label="Username" hint="Friends search this to add you." placeholder="rahul_01"
                autoCapitalize="none" autoCorrect={false} value={username} onChangeText={setUsername} />
            <Field label="Mobile number" hint="For finding friends in the mobile app later." placeholder="9876511111"
                keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
            <Button title="Continue" busy={busy} busyTitle="Creating..." onPress={submit} />
            {error !== '' && <ErrorText message={error} />}
        </View>
    )
}

const styles = StyleSheet.create({
    page: { gap: 16 },
    title: { fontSize: 24, fontWeight: '700', color: colors.text },
})