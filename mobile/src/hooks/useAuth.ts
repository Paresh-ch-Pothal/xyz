import { onAuthStateChanged, type User } from 'firebase/auth'
import { useEffect, useState } from 'react'
import { auth } from '../config/firebase'
import { getMyProfile } from '../services/user.services'
import type { Profile } from '../types/user'

/** Tracks who is signed in and loads their profile from the server. */
export function useAuth() {
    const [user, setUser] = useState<User | null>(null)
    const [profile, setProfile] = useState<Profile | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [attempt, setAttempt] = useState(0)

    useEffect(
        () =>
            onAuthStateChanged(auth, async (current) => {
                setLoading(true)
                setUser(current)
                setProfile(null)
                setError('')
                try {
                    if (current) setProfile((await getMyProfile()).user)
                } catch (err) {
                    setError((err as Error).message)
                }
                setLoading(false)
            }),
        [attempt],
    )

    return { user, profile, setProfile, loading, error, reload: () => setAttempt((n) => n + 1) }
}