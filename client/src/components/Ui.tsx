import { useEffect, useState, type ReactNode } from 'react'

export type Screen = 'home' | 'send' | 'read' | 'vault' | 'contacts' | 'backup' | 'security' | 'help'

export function Card({ children }: { children: ReactNode }) {
    return <div className="rounded-2xl border border-line bg-white p-4">{children}</div>
}

export function MenuRow(p: { title: string; hint: string; onClick: () => void }) {
    return (
        <button onClick={p.onClick}
            className="flex items-center justify-between rounded-2xl border border-line bg-white p-4 text-left">
            <span>
                <span className="block text-lg font-bold">{p.title}</span>
                <span className="text-muted">{p.hint}</span>
            </span>
            <span aria-hidden="true" className="text-2xl text-brand">›</span>
        </button>
    )
}

const items: [Screen, string][] = [
    ['home', 'Home'], ['send', 'Send'], ['read', 'Read'],
    ['vault', 'Vault'], ['contacts', 'Contacts'], ['backup', 'Backup'], ['security', 'Security'], ['help', 'Guide'],
]

export function BottomNav({ current, onChange }: { current: Screen; onChange: (s: Screen) => void }) {
    return (
        <nav className="sticky bottom-0 flex border-t border-line bg-white md:static md:w-52 md:flex-col md:border-r md:border-t-0">
            {items.map(([id, label]) => (
                <button key={id} onClick={() => onChange(id)} aria-current={current === id}
                    className={`h-14 flex-1 border-t-4 md:h-12 md:flex-none md:border-l-4 md:border-t-0 md:pl-5 md:text-left
            ${id === 'backup' || id === 'security' || id === 'help' ? 'hidden md:block' : ''}
            ${current === id ? 'border-brand font-bold text-brand' : 'border-transparent text-muted'}`}>
                    {label}
                </button>
            ))}
        </nav>
    )
}


export const field = 'w-full rounded-xl border border-line bg-white p-3'
export const primary =
    'flex h-12 items-center justify-center rounded-xl bg-brand px-4 font-bold text-white disabled:opacity-60'
export const secondary =
    'flex h-12 items-center justify-center rounded-xl border-2 border-brand font-bold text-brand'

export function Step(p: { number: number; title: string; children: ReactNode }) {
    return (
        <div className="flex gap-3">
            <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-brand font-bold text-white">
                {p.number}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
                <h3 className="text-lg font-bold">{p.title}</h3>
                {p.children}
            </div>
        </div>
    )
}


export function Spinner({ label }: { label?: string }) {
    return (
        <span role="status" className="inline-flex items-center gap-2">
            <span aria-hidden="true"
                className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
            {label}
        </span>
    )
}

// Full-screen loading. After 5 seconds it explains why it is slow (free server waking up).
export function PageLoader() {
    const [slow, setSlow] = useState(false)
    useEffect(() => {
        const timer = setTimeout(() => setSlow(true), 5000)
        return () => clearTimeout(timer)
    }, [])
    return (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center text-muted">
            <Spinner label="Loading..." />
            {slow && <p>The server is waking up. This can take up to a minute.</p>}
        </div>
    )
}