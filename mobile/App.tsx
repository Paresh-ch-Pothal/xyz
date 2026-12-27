import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context'
import { useAuth } from './src/hooks/useAuth'
import { KeyGateScreen, type Unlocked } from './src/screens/KeyGateScreen'
import { LoginScreen } from './src/screens/LoginScreen'
import { MainScreen } from './src/screens/MainScreen'
import { RegisterScreen } from './src/screens/RegisterScreen'
import { signOutEverywhere } from './src/services/google'
import { colors } from './src/theme'
import { Button, ErrorText, PageLoader } from './src/ui/components'

export default function App() {
  return (
    <SafeAreaProvider>
      <Screens />
    </SafeAreaProvider>
  )
}

function Screens() {
  const { user, profile, setProfile, loading, error, reload } = useAuth()
  const [keys, setKeys] = useState<Unlocked>()
  const insets = useSafeAreaInsets() // the space taken by the status bar and phone buttons

  // Forget the keys whenever the signed-in person changes
  useEffect(() => setKeys(undefined), [user?.uid])

  function setup() {
    if (loading) return <PageLoader />
    if (!user) return <LoginScreen />
    if (error) {
      return (
        <View style={styles.stack}>
          <ErrorText message={error} />
          <Button title="Try again" onPress={reload} />
        </View>
      )
    }
    if (!profile) return <RegisterScreen onDone={setProfile} />
    return <KeyGateScreen userId={user.uid} username={profile.username} serverKey={profile.publicKey} onUnlock={setKeys} />
  }

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.logo}>XYZ</Text>
        {user && (
          <Pressable accessibilityRole="button" style={styles.signOut} onPress={signOutEverywhere}>
            <Text style={styles.signOutText}>Sign out</Text>
          </Pressable>
        )}
      </View>
      {user && profile && keys && !loading && !error ? (
        <MainScreen userId={user.uid} profile={profile} keys={keys} />
      ) : (
        <ScrollView
          contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 20 }]}
          keyboardShouldPersistTaps="handled"
        >
          {setup()}
        </ScrollView>
      )}
      <StatusBar style="light" />
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: {
    backgroundColor: colors.brand, paddingBottom: 14, paddingHorizontal: 20,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  logo: { color: colors.white, fontSize: 24, fontWeight: '700' },
  signOut: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.7)', borderRadius: 8, paddingVertical: 8, paddingHorizontal: 14 },
  signOutText: { color: colors.white, fontWeight: '700' },
  body: { padding: 20 },
  stack: { gap: 16 },
})