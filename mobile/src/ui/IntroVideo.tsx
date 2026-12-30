import * as SplashScreen from 'expo-splash-screen'
import { useVideoPlayer, VideoView } from 'expo-video'
import { useEffect } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

// Keep the phone's own splash screen until the video is ready, so there is no white flash
SplashScreen.preventAutoHideAsync().catch(() => undefined)

const hideSplash = () => SplashScreen.hideAsync().catch(() => undefined)

/** The WrapKey intro. Plays once each time the app starts, and a tap skips it. */
export function IntroVideo({ onDone }: { onDone: () => void }) {
    const player = useVideoPlayer(require('../../assets/wrapkey-intro.mp4'), (p) => {
        p.loop = false
        p.play()
    })

    useEffect(() => {
        const ended = player.addListener('playToEnd', onDone)
        const changed = player.addListener('statusChange', ({ status }) => {
            if (status === 'readyToPlay') void hideSplash()
            if (status === 'error') {
                void hideSplash()
                onDone() // never trap the person on a broken intro
            }
        })
        const fallback = setTimeout(() => void hideSplash(), 3000)
        return () => {
            ended.remove()
            changed.remove()
            clearTimeout(fallback)
            void hideSplash()
        }
    }, [player, onDone])

    return (
        <View style={styles.cover}>
            <VideoView player={player} style={styles.video} contentFit="contain" nativeControls={false} />
            <Pressable accessibilityRole="button" accessibilityLabel="Skip the intro" style={styles.cover} onPress={onDone}>
                <Text style={styles.skip}>Tap to skip</Text>
            </Pressable>
        </View>
    )
}

const styles = StyleSheet.create({
    cover: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#000000' },
    video: { flex: 1 },
    skip: { position: 'absolute', bottom: 48, alignSelf: 'center', color: 'rgba(255,255,255,0.55)', fontSize: 14 },
})