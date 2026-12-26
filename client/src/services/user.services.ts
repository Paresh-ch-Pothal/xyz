import type { Profile } from '../types/user'
import { api } from './api'

export const getMyProfile = () => api<{ user: Profile | null }>('/users/me')

export const registerUser = (username: string, phone: string) =>
    api<{ user: Profile }>('/users', { username, phone })

export const savePublicKey = (publicKey: string) =>
    api<{ user: Profile }>('/users/me/public-key', { publicKey }, 'PUT')

export const resetPublicKey = (publicKey: string) =>
    api<{ user: Profile }>('/users/me/reset-key', { publicKey })