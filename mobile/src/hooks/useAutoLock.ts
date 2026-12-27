import { useEffect, useRef } from 'react'
import { AppState } from 'react-native'
import { isPrompting, loadLockSettings, shouldLock } from '../services/lock.services'

/** Calls onLock when the app comes back after being away longer than the chosen time. */
export function useAutoLock(userId: string | undefined, active: boolean, onLock: () => void) {
    const leftAt = useRef<number | undefined>(undefined)

    useEffect(() => {
        if (!userId || !active) return
        const subscription = AppState.addEventListener('change', async (state) => {
            if (isPrompting()) return
            if (state === 'background') {
                leftAt.current = Date.now()
                return
            }
            if (state === 'active') {
                const settings = await loadLockSettings(userId).catch(() => undefined)
                if (settings && shouldLock(settings, leftAt.current, Date.now())) onLock()
                leftAt.current = undefined
            }
        })
        return () => subscription.remove()
    }, [userId, active, onLock])
}