import { onAuthStateChanged, type User } from 'firebase/auth'
import { useEffect, useState } from 'react'
import { auth } from '../config/firebase'

import type { Profile } from '../types/user'
import { getMyProfile } from '../services/user.services'

export function useAuth() {
    const [user, setUser] = useState<User | null>(null)
    const [profile, setProfile] = useState<Profile | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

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
        [],
    )

    return { user, profile, setProfile, loading, error }
}