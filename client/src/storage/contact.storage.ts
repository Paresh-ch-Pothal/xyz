import type { Contact } from '../types/contact'
import { run } from './db'

export const loadContacts = async (uid: string) =>
    (await run<Contact[] | undefined>('contacts', 'readonly', (s) => s.get(uid))) ?? []

export const saveContacts = (uid: string, contacts: Contact[]) =>
    run('contacts', 'readwrite', (s) => s.put(contacts, uid))