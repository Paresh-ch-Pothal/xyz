import type { NextFunction, Request, Response } from 'express'
import { firebaseAuth } from '../config/firebase.js'
import { HttpError } from '../utils/http_error.js'


export async function requireAuth(req: Request, res: Response, next: NextFunction) {
    const token = req.headers.authorization?.replace('Bearer ', '')
    if (!token) throw new HttpError(401, 'Please sign in')

    try {
        res.locals.authUser = await firebaseAuth.verifyIdToken(token)
    } catch {
        throw new HttpError(401, 'Please sign in again')
    }
    next()
}