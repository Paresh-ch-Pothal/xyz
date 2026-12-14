import type { ReactNode } from 'react'

export type Screen = 'home' | 'send' | 'read' | 'vault' | 'contacts' | 'backup'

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
    ['vault', 'Vault'], ['contacts', 'Contacts'], ['backup', 'Backup'],
]

export function BottomNav({ current, onChange }: { current: Screen; onChange: (s: Screen) => void }) {
    return (
        <nav className="sticky bottom-0 flex border-t border-line bg-white md:static md:w-52 md:flex-col md:border-r md:border-t-0">
            {items.map(([id, label]) => (
                <button key={id} onClick={() => onChange(id)} aria-current={current === id}
                    className={`h-14 flex-1 border-t-4 md:h-12 md:flex-none md:border-l-4 md:border-t-0 md:pl-5 md:text-left
            ${id === 'backup' ? 'hidden md:block' : ''}
            ${current === id ? 'border-brand font-bold text-brand' : 'border-transparent text-muted'}`}>
                    {label}
                </button>
            ))}
        </nav>
    )
}


export const field = 'w-full rounded-xl border border-line bg-white p-3'
export const primary = 'h-12 rounded-xl bg-brand font-bold text-white disabled:opacity-50'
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