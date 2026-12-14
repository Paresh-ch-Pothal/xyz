import { initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { env } from './env.js'

initializeApp({ projectId: env.firebaseProjectId })

export const firebaseAuth = getAuth()