import { getApp, getApps, initializeApp } from 'firebase/app'
import { getAuth, getReactNativePersistence, initializeAuth } from 'firebase/auth'
import { getJson, removeItem, setJson } from '../storage/db'
import { firebaseConfig } from './env'

const app = getApps().length ? getApp() : initializeApp(firebaseConfig)

// Firebase remembers who is signed in, using our own phone storage
const storage = {
    getItem: async (key: string) => (await getJson<string>('auth', key)) ?? null,
    setItem: (key: string, value: string) => setJson('auth', key, value),
    removeItem: (key: string) => removeItem('auth', key),
}

function createAuth() {
    try {
        return initializeAuth(app, { persistence: getReactNativePersistence(storage) })
    } catch {
        return getAuth(app) // already set up (happens when code reloads)
    }
}

export const auth = createAuth()