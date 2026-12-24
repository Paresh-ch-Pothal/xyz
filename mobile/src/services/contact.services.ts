import type { Contact } from '../types/contact'
import { api } from './api'

export const findContact = (username: string) =>
    api<{ contact: Contact }>(`/users/lookup/${encodeURIComponent(username)}`)