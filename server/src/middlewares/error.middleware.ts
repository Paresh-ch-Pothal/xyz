import type { NextFunction, Request, Response } from 'express'
import { HttpError } from '../utils/http_error.js'



export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
    if (err instanceof HttpError) {
        return void res.status(err.status).json({ error: err.message })
    }
    // MongoDB code 11000 means a unique value already exists
    if ((err as { code?: number }).code === 11000) {
        return void res.status(409).json({ error: 'Username, phone or account already registered' })
    }
    const status = (err as { status?: number }).status
    if (status && status >= 400 && status < 500) {
        return void res.status(status).json({ error: 'Invalid request' })
    }
    console.error(err)
    res.status(500).json({ error: 'Something went wrong' })
}