import { useState } from 'react'
import { registerUser } from '../services/user.services'
import type { Profile } from '../types/user'
import { field, primary, Spinner } from './Ui'

export function RegisterForm({ onDone }: { onDone: (profile: Profile) => void }) {
    const [username, setUsername] = useState('')
    const [phone, setPhone] = useState('')
    const [error, setError] = useState('')

    const [busy, setBusy] = useState(false)

    async function submit() {
        setError('')
        setBusy(true)
        try {
            onDone((await registerUser(username, phone)).user)
        } catch (err) {
            setError((err as Error).message)
            setBusy(false)
        }
    }

    return (
        <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); submit() }}>
            <h2 className="text-2xl font-bold">Create your profile</h2>
            <label className="flex flex-col gap-1 font-bold">
                Username
                <input className={`${field} font-normal`} placeholder="rahul_01"
                    value={username} onChange={(e) => setUsername(e.target.value)} />
                <span className="text-sm font-normal text-muted">Friends search this to add you.</span>
            </label>
            <label className="flex flex-col gap-1 font-bold">
                Mobile number
                <input className={`${field} font-normal`} type="tel" placeholder="9876511111"
                    value={phone} onChange={(e) => setPhone(e.target.value)} />
                <span className="text-sm font-normal text-muted">For finding friends in the mobile app later.</span>
            </label>
            <button className={primary} disabled={busy}>
                {busy ? <Spinner label="Creating..." /> : 'Continue'}
            </button>
            {error && <p role="alert" className="text-red-700">{error}</p>}
        </form>
    )
}