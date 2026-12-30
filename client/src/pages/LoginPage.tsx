// import { signInWithPopup } from 'firebase/auth'
// import { Card } from '../components/Ui'
// import { auth, googleProvider } from '../config/firebase'

// export function LoginPage() {
//     return (
//         <div className="grid gap-4 p-5 md:grid-cols-2 md:items-center md:gap-8 md:p-12">
//             <h2 className="text-3xl font-bold">Private messages on WhatsApp</h2>
//             <p className="text-muted">Lock a message here. Only your friend can open it.</p>
//             <Card>
//                 <h3 className="font-bold">Getting started</h3>
//                 <ol className="list-decimal pl-5">
//                     <li>Sign in with Google.</li>
//                     <li>Choose a username and enter your number.</li>
//                     <li>Create a message password and remember it.</li>
//                 </ol>
//             </Card>
//             <button className="h-12 rounded-xl bg-brand font-bold text-white"
//                 onClick={() => signInWithPopup(auth, googleProvider)}>
//                 Continue with Google
//             </button>
//         </div>
//     )
// }


import { signInWithPopup } from 'firebase/auth'
import { useState } from 'react'
import { Card, primary, Spinner } from '../components/Ui'
import { auth, googleProvider } from '../config/firebase'

export function LoginPage() {
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    async function signIn() {
        setError('')
        setBusy(true)
        try {
            await signInWithPopup(auth, googleProvider)
        } catch {
            setError('Sign-in was cancelled or failed. Please try again.')
            setBusy(false)
        }
    }

    return (
        <div className="grid gap-4 p-5 md:grid-cols-2 md:items-center md:gap-8 md:p-12">
            <div>
                <img src="/wrapkey-logo-dark.png" alt="WrapKey" className="mx-auto mb-4 h-40 w-40 md:mx-0" />
                <h2 className="text-3xl font-bold">Private messages on any app</h2>
                <p className="text-muted">Lock a message here. Only your friend can open it.</p>
            </div>
            <div className="flex flex-col gap-4">
                <Card>
                    <h3 className="font-bold">Getting started</h3>
                    <ol className="list-decimal pl-5">
                        <li>Sign in with Google.</li>
                        <li>Choose a username and enter your number.</li>
                        <li>Create a message password and remember it.</li>
                    </ol>
                </Card>
                <button className={primary} disabled={busy} onClick={signIn}>
                    {busy ? <Spinner label="Signing in..." /> : 'Continue with Google'}
                </button>
                {error && <p role="alert" className="text-red-700">{error}</p>}
            </div>
        </div>
    )
}