import type { Contact } from '../types/contact'
import { getJson, setJson } from './db'

export const loadContacts = async (uid: string) => (await getJson<Contact[]>('contacts', uid)) ?? []
export const saveContacts = (uid: string, contacts: Contact[]) => setJson('contacts', uid, contacts)