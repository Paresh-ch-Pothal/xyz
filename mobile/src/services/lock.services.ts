import * as LocalAuthentication from 'expo-local-authentication'
import { getJson, setJson } from '../storage/db'

export type LockSettings = { enabled: boolean; timeoutSec: number }
export const TIMEOUTS: [number, string][] = [[30, '30 seconds'], [60, '1 minute'], [300, '5 minutes']]
const DEFAULTS: LockSettings = { enabled: false, timeoutSec: 60 }
const settingsId = (userId: string) => `lock:${userId}`

export async function loadLockSettings(userId: string): Promise<LockSettings> {
    return { ...DEFAULTS, ...(await getJson<Partial<LockSettings>>('keys', settingsId(userId))) }
}

export const saveLockSettings = (userId: string, settings: LockSettings) =>
    setJson('keys', settingsId(userId), settings)

/** True when the lock is on and the app was away for at least the chosen time. */
export function shouldLock(settings: LockSettings, leftAt: number | undefined, now: number) {
    return settings.enabled && leftAt !== undefined && now - leftAt >= settings.timeoutSec * 1000
}

// While the fingerprint prompt is open, the app must not count that as "leaving"
let prompting = false
export const isPrompting = () => prompting

export type Availability = 'ready' | 'no-hardware' | 'not-enrolled'

export async function lockAvailability(): Promise<Availability> {
    if (!(await LocalAuthentication.hasHardwareAsync())) return 'no-hardware'
    if (!(await LocalAuthentication.isEnrolledAsync())) return 'not-enrolled'
    return 'ready'
}

/** Shows the fingerprint, face or phone-PIN prompt. Returns true if the person passed it. */
export async function confirmWithBiometrics(reason: string): Promise<boolean> {
    prompting = true
    try {
        const result = await LocalAuthentication.authenticateAsync({ promptMessage: reason, cancelLabel: 'Cancel' })
        return result.success
    } finally {
        prompting = false
    }
}