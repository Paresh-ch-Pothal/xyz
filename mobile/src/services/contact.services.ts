import type { Contact } from '../types/contact'
import { api } from './api'

export const findContact = (username: string) =>
    api<{ contact: Contact & { keyResetAt?: string } }>(`/users/lookup/${encodeURIComponent(username)}`)
