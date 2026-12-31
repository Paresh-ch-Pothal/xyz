import { StatusBar } from 'expo-status-bar'
import { useCallback, useEffect, useState } from 'react'
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context'
import { useAuth } from './src/hooks/useAuth'
import { KeyGateScreen, type Unlocked } from './src/screens/KeyGateScreen'
import { LoginScreen } from './src/screens/LoginScreen'
import { MainScreen } from './src/screens/MainScreen'
import { RegisterScreen } from './src/screens/RegisterScreen'
import { signOutEverywhere } from './src/services/google'
import { colors } from './src/theme'
import { Button, ErrorText, PageLoader } from './src/ui/components'
import { useAutoLock } from './src/hooks/useAutoLock'
import { LockScreen } from './src/screens/LockScreen'
import { useShareIntent } from 'expo-share-intent'
import { IntroVideo } from './src/ui/IntroVideo'

export default function App() {
  // Receives text shared from other apps (WhatsApp, Telegram, ...) and keeps it until it is read
  const { hasShareIntent, shareIntent, resetShareIntent } = useShareIntent()
  const [shared, setShared] = useState('')
  const [introDone, setIntroDone] = useState(false)
  const finishIntro = useCallback(() => setIntroDone(false), [])

  useEffect(() => {
    if (!hasShareIntent) return
    const text = shareIntent.text ?? shareIntent.webUrl ?? ''
    if (text) {
      setShared(text)
      setIntroDone(true) // someone shared a message to read: no intro
    }
    resetShareIntent()
  }, [hasShareIntent, shareIntent, resetShareIntent])

  return (
    <SafeAreaProvider>
      <Screens shared={shared} onSharedHandled={() => setShared('')} />
      {!introDone && <IntroVideo onDone={finishIntro} />}
    </SafeAreaProvider>
  )
}

function Screens({ shared, onSharedHandled }: { shared: string; onSharedHandled: () => void }) {
  const { user, profile, setProfile, loading, error, reload } = useAuth()
  const [keys, setKeys] = useState<Unlocked>()
  const insets = useSafeAreaInsets() // the space taken by the status bar and phone buttons
  const [locked, setLocked] = useState(false)

  // Forget the keys whenever the signed-in person changes
  useEffect(() => {
    setKeys(undefined)
    setLocked(false)
  }, [user?.uid])

  const ready = !!(user && profile && keys && !loading && !error)
  const lockNow = useCallback(() => setLocked(true), [])
  useAutoLock(user?.uid, ready, lockNow)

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
        <View style={styles.brand}>
          <Image source={require('./assets/wrapkey-mark.png')} style={styles.mark} />
          <Text style={styles.logo}>WrapKey</Text>
        </View>
        {user && (
          <Pressable accessibilityRole="button" style={styles.signOut} onPress={signOutEverywhere}>
            <Text style={styles.signOutText}>Sign out</Text>
          </Pressable>
        )}
      </View>
      {user && profile && keys && !loading && !error ? (
        <MainScreen userId={user.uid} profile={profile} keys={keys} shared={shared} onSharedHandled={onSharedHandled} />
      ) : (
        <ScrollView
          contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 20 }]}
          keyboardShouldPersistTaps="handled"
        >
          {setup()}
        </ScrollView>
      )}
      {locked && ready && (
        <LockScreen
          onUnlocked={() => setLocked(false)}
          onUsePassword={() => {
            setLocked(false)
            setKeys(undefined) // forgets the keys, so the message password is needed
          }}
        />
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
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: { width: 32, height: 32, resizeMode: 'contain' },
})