import { useState } from 'react'
import { Card, primary, secondary } from './Ui'

/** Shown right after starting over: tells the person what their friends must do. */
export function AfterReset({ username, onDone }: { username: string; onDone: () => void }) {
    const [copied, setCopied] = useState(false)
    const text =
        `Hi! I started over with new keys on WrapKey, so my safety number changed. ` +
        `Please open WrapKey, go to Contacts, search @${username}, and call me to compare the new safety number. ` +
        `Then tap “update contact”. Until you do, messages between us will not open.`

    async function copy() {
        try {
            await navigator.clipboard.writeText(text)
            setCopied(true)
        } catch {
            setCopied(false)
        }
    }

    async function share() {
        try {
            await navigator.share({ text })
        } catch {
            // the person closed the share menu
        }
    }

    return (
        <div className="mx-auto flex w-full max-w-md flex-col gap-3">
            <h2 className="text-2xl font-bold">Now tell your friends</h2>
            <Card>
                <p>Your friends still have your old key. Until they update it, messages between you will not open.</p>
                <p className="mt-2 font-bold">Send them this:</p>
                <p className="mt-1 rounded-xl bg-[#EAF2F0] p-3">{text}</p>
            </Card>
            <button className={secondary} onClick={copy}>{copied ? 'Copied' : 'Copy message'}</button>
            {'share' in navigator && <button className={secondary} onClick={share}>Share</button>}
            <p className="text-muted">You do not need to add anyone again. Your own contacts are still saved.</p>
            <button className={primary} onClick={onDone}>Continue to WrapKey</button>
        </div>
    )
}