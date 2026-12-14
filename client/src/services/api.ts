import { auth } from '../config/firebase'

export async function api<T>(path: string, body?: object, method = body ? 'POST' : 'GET'): Promise<T> {
    const token = await auth.currentUser?.getIdToken()
    const res = await fetch(`${import.meta.env.VITE_API_URL}/api${path}`, {
        method: method,
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.error ?? 'Cannot reach the server')
    return data as T
}