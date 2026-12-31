import * as SplashScreen from 'expo-splash-screen'
import { useVideoPlayer, VideoView } from 'expo-video'
import { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'

// Keep the phone's own splash screen until the video is ready, so there is no white flash
SplashScreen.preventAutoHideAsync().catch(() => undefined)

const hideSplash = () => SplashScreen.hideAsync().catch(() => undefined)

/** The WrapKey intro. It plays once each time the app starts, and everyone sees it. */
export function IntroVideo({ onDone }: { onDone: () => void }) {
    const player = useVideoPlayer(require('../../assets/wrapkey-intro.mp4'), (p) => {
        p.loop = false
        p.play()
    })

    useEffect(() => {
        let started = false
        const ended = player.addListener('playToEnd', onDone)
        const changed = player.addListener('statusChange', ({ status }) => {
            if (status === 'readyToPlay') {
                started = true
                void hideSplash()
            }
            if (status === 'error') {
                void hideSplash()
                onDone() // never trap the person on a broken intro
            }
        })
        const fallback = setTimeout(() => void hideSplash(), 3000)
        // Safety nets, so a problem with the video can never lock someone out of the app
        const notStarted = setTimeout(() => { if (!started) onDone() }, 6000)
        const tooLong = setTimeout(onDone, 12000)
        return () => {
            ended.remove()
            changed.remove()
            clearTimeout(fallback)
            clearTimeout(notStarted)
            clearTimeout(tooLong)
            void hideSplash()
        }
    }, [player, onDone])

    // A plain view with the video on it: nothing is drawn over the video and there is no skip button
    return (
        <View style={styles.cover}>
            <VideoView player={player} style={styles.video} contentFit="contain" nativeControls={false} />
        </View>
    )
}

const styles = StyleSheet.create({
    cover: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#000000' },
    video: { flex: 1 },
})