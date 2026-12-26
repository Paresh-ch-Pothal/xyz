import type { Request, Response } from 'express'
import { User } from '../models/user.model.js'
import { validatePublicKey, validateRegistration } from '../validator/user.validator.js'
import { HttpError } from '../utils/http_error.js'


/** Returns the signed-in user's profile, or null if not registered. */
export async function getMe(_req: Request, res: Response) {
    const user = await User.findOne({ uid: res.locals.authUser.uid })
    res.json({ user })
}

/** Creates a profile for the signed-in user. */
export async function register(req: Request, res: Response) {
    const input = validateRegistration(req.body)
    const { uid, email } = res.locals.authUser
    const user = await User.create({ uid, email, ...input })
    res.status(201).json({ user })
}

/** Saves the user's public key, only if no different key exists. */
export async function savePublicKey(req: Request, res: Response) {
    const publicKey = validatePublicKey(req.body)
    const user = await User.findOneAndUpdate(
        { uid: res.locals.authUser.uid, publicKey: { $in: [null, publicKey] } },
        { publicKey },
        { returnDocument: 'after' },
    )
    if (!user) throw new HttpError(409, 'A different key is already registered')
    res.json({ user })
}

/** Finds a friend by username. */
export async function findByUsername(req: Request, res: Response) {
    const username = String(req.params.username).trim().toLowerCase()
    const user = await User.findOne({ username })
    if (!user?.publicKey) throw new HttpError(404, 'No user with keys found')
    if (user.uid === res.locals.authUser.uid) throw new HttpError(400, 'That is you')
    res.json({
        contact: { username: user.username, publicKey: user.publicKey, keyResetAt: user.keyResetAt },
    })
}


export async function resetPublicKey(req: Request, res: Response) {
    const publicKey = validatePublicKey(req.body)
    const user = await User.findOneAndUpdate(
        { uid: res.locals.authUser.uid },
        { publicKey, keyResetAt: new Date() },
        { returnDocument: 'after' },
    )
    if (!user) throw new HttpError(404, 'Profile not found')
    res.json({ user })
}