import { auth } from '../config/firebase'
import { API_URL } from '../config/env'

/** Calls our server, adding the signed-in user's token. */
export async function api<T>(path: string, body?: object, method = body ? 'POST' : 'GET'): Promise<T> {
    const token = await auth.currentUser?.getIdToken()
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 60_000) // the free server can take a minute to wake up

    let res: Response
    try {
        res = await fetch(`${API_URL}/api${path}`, {
            method,
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: body ? JSON.stringify(body) : undefined,
            signal: controller.signal,
        })
    } catch {
        throw new Error('Cannot reach the server. It may be waking up, so try again in a minute.')
    } finally {
        clearTimeout(timer)
    }
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.error ?? 'Something went wrong')
    return data as T
}