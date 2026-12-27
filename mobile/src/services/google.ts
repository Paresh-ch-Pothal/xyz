import { GoogleSignin, isSuccessResponse } from '@react-native-google-signin/google-signin'
import { GoogleAuthProvider, reauthenticateWithCredential, signInWithCredential, signOut } from 'firebase/auth'
import { auth } from '../config/firebase'
import { GOOGLE_WEB_CLIENT_ID } from '../config/env'

GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID })

/** Opens Google's account chooser and signs in to Firebase. Returns false if cancelled. */
export async function signInWithGoogle(): Promise<boolean> {
    await GoogleSignin.hasPlayServices()
    const response = await GoogleSignin.signIn()
    if (!isSuccessResponse(response)) return false
    const idToken = response.data.idToken
    if (!idToken) throw new Error('Google did not return a sign-in token')
    await signInWithCredential(auth, GoogleAuthProvider.credential(idToken))
    return true
}

export async function signOutEverywhere() {
    await GoogleSignin.signOut().catch(() => undefined)
    await signOut(auth)
}

export async function reauthenticateWithGoogle() {
    const user = auth.currentUser
    if (!user) throw new Error('Please sign in again')
    await GoogleSignin.hasPlayServices()
    const response = await GoogleSignin.signIn()
    if (!isSuccessResponse(response)) throw new Error('Google sign-in was cancelled')
    const idToken = response.data.idToken
    if (!idToken) throw new Error('Google did not return a sign-in token')
    try {
        await reauthenticateWithCredential(user, GoogleAuthProvider.credential(idToken))
    } catch {
        throw new Error('Please choose the same Google account you are signed in with')
    }
    await user.getIdToken(true) // make sure the new sign-in time is used
}