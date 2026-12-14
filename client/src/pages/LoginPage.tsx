import { signInWithPopup } from 'firebase/auth'
import { auth, googleProvider } from '../config/firebase'

export function LoginPage() {
    return (
        <button className="rounded bg-black p-2 text-white"
            onClick={() => signInWithPopup(auth, googleProvider)}>
            Continue with Google
        </button>
    )
}