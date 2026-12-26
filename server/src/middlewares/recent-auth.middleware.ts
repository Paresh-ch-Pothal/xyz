import type { NextFunction, Request, Response } from 'express'
import { HttpError } from '../utils/http_error.js'


/**
 * Only lets the request through if the person signed in with Google very recently.
 * This stops a stolen, old login session from doing risky things like resetting keys.
 */
export function requireRecentSignIn(maxAgeSeconds: number) {
    return (_req: Request, res: Response, next: NextFunction) => {
        const signedInAt = Number(res.locals.authUser?.auth_time ?? 0)
        if (Date.now() / 1000 - signedInAt > maxAgeSeconds) {
            throw new HttpError(401, 'Please sign in with Google again, then try again')
        }
        next()
    }
}