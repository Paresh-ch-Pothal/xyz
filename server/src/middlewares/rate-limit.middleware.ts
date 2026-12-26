import { rateLimit } from 'express-rate-limit'

const make = (windowMinutes: number, limit: number, message: string) =>
    rateLimit({
        windowMs: windowMinutes * 60 * 1000,
        limit,
        standardHeaders: 'draft-7',
        legacyHeaders: false,
        message: { error: message },
    })

export const generalLimiter = make(15, 300, 'Too many requests. Please wait a few minutes.')
export const lookupLimiter = make(10, 30, 'Too many searches. Please wait a few minutes.')
export const registerLimiter = make(60, 10, 'Too many attempts. Please try again later.')
export const resetLimiter = make(60, 5, 'Too many reset attempts. Please try again later.')