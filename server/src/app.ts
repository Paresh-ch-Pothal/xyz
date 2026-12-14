import express from 'express'
import { errorHandler } from './middlewares/error.middleware.js'
import { userRoutes } from './routes/user.routes.js'
import cors from 'cors'
import { env } from './config/env.js'

export const app = express()
app.use(cors({ origin: env.clientUrl }))

app.use(express.json())
app.use('/api/users', userRoutes)
app.use(errorHandler)