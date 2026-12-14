import { useState } from 'react'

import type { Profile } from '../types/user'
import { registerUser } from '../services/user.services'

export function RegisterForm({ onDone }: { onDone: (profile: Profile) => void }) {
    const [username, setUsername] = useState('')
    const [phone, setPhone] = useState('')
    const [error, setError] = useState('')

    async function submit() {
        try {
            setError('')
            onDone((await registerUser(username, phone)).user)
        } catch (err) {
            setError((err as Error).message)
        }
    }

    return (
        <div className="flex flex-col gap-3">
            <input className="rounded border p-2" placeholder="Username"
                value={username} onChange={(e) => setUsername(e.target.value)} />
            <input className="rounded border p-2" placeholder="Mobile number"
                value={phone} onChange={(e) => setPhone(e.target.value)} />
            <button className="rounded bg-black p-2 text-white" onClick={submit}>Register</button>
            {error && <p className="text-red-600">{error}</p>}
        </div>
    )
}