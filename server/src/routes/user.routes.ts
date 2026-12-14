import { Router } from 'express'
import { findByUsername, getMe, register, savePublicKey } from '../controllers/user.controller.js'
import { requireAuth } from '../middlewares/auth.middleware.js'

export const userRoutes = Router()


userRoutes.get('/me', requireAuth, getMe)
userRoutes.post('/', requireAuth, register)
userRoutes.put('/me/public-key', requireAuth, savePublicKey)
userRoutes.get('/lookup/:username', requireAuth, findByUsername)