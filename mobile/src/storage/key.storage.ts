import type { LockedKey } from '../crypto/keys'
import { getJson, setJson } from './db'

export type StoredKeys = { publicKey: string; locked: LockedKey; recovery?: LockedKey }

export const loadKeys = (uid: string) => getJson<StoredKeys>('keys', uid)
export const saveKeys = (uid: string, keys: StoredKeys) => setJson('keys', uid, keys)