import { HttpError } from "../utils/http_error.js";



export function validateRegistration(body: { username?: unknown; phone?: unknown } = {}) {
    const username = String(body.username ?? '').trim().toLowerCase()
    let phone = String(body.phone ?? '').replace(/[\s-]/g, '')
    if (/^\d{10}$/.test(phone)) phone = `+91${phone}` // assume India

    if (!/^[a-z0-9_]{3,20}$/.test(username)) {
        throw new HttpError(400, 'Username: 3-20 letters, numbers or _')
    }
    if (!/^\+\d{10,15}$/.test(phone)) {
        throw new HttpError(400, 'Enter a valid phone number')
    }
    return { username, phone }
}

export function validatePublicKey(body: { publicKey?: unknown } = {}) {
    const publicKey = String(body.publicKey ?? '')
    if (!/^[A-Za-z0-9_-]{43}$/.test(publicKey)) throw new HttpError(400, 'Invalid public key')
    return publicKey
}