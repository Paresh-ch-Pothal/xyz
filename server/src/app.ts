// import express from 'express'
// import { errorHandler } from './middlewares/error.middleware.js'
// import { userRoutes } from './routes/user.routes.js'
// import cors from 'cors'
// import { env } from './config/env.js'

// export const app = express()
// app.use(cors({ origin: env.clientUrl }))

// app.use(express.json())
// app.use('/api/users', userRoutes)
// app.use(errorHandler)


import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { env } from './config/env.js'
import { errorHandler } from './middlewares/error.middleware.js'
import { generalLimiter } from './middlewares/rate-limit.middleware.js'
import { userRoutes } from './routes/user.routes.js'

export const app = express()

app.set('trust proxy', 1) // Render sits in front of the server
app.use(helmet()) // standard security headers
app.use(cors({ origin: env.clientUrl }))
app.use(generalLimiter)
app.use(express.json({ limit: '10kb' })) // refuse huge requests
app.use('/api/users', userRoutes)
app.use(errorHandler) // must be last