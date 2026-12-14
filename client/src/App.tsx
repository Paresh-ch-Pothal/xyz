import { signOut } from 'firebase/auth'
import { RegisterForm } from './components/RegisterForm'
import { auth } from './config/firebase'
import { useAuth } from './hooks/useAuth'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'

export default function App() {
  const { user, profile, setProfile, loading, error } = useAuth()

  function screen() {
    if (loading) return <p>Loading...</p>
    if (!user) return <LoginPage />
    if (error) return <p className="text-red-600">{error}</p>
    if (!profile) return <RegisterForm onDone={setProfile} />
    return <HomePage profile={profile} userId={user.uid} />
  }

  return (
    <main className="mx-auto flex max-w-sm flex-col gap-3 p-8">
      <h1 className="text-3xl font-bold">XYZ</h1>
      {screen()}
      {user && <button className="underline" onClick={() => signOut(auth)}>Sign out</button>}
    </main>
  )
}