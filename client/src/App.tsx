import { signOut } from 'firebase/auth'
import { RegisterForm } from './components/RegisterForm'
import { auth } from './config/firebase'
import { useAuth } from './hooks/useAuth'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { PageLoader } from './components/Ui'

export default function App() {
  const { user, profile, setProfile, loading, error } = useAuth()

  function screen() {
    if (loading) return <PageLoader />
    if (!user) return <LoginPage />
    if (error) return <p className="text-red-600">{error}</p>
    if (!profile) return (
      <div className="mx-auto w-full max-w-md p-5">
        <RegisterForm onDone={setProfile} />
      </div>
    )
    return <HomePage profile={profile} userId={user.uid} />
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col md:max-w-5xl">
      <header className="flex items-center justify-between bg-brand px-5 py-4 text-white">
        <div className="flex items-center gap-2">
          <img src="/wrapkey-mark.png" alt="" className="h-8 w-8" />
          <h1 className="text-2xl font-bold">WrapKey</h1>
        </div>
        {user && (
          <button
            className="rounded-lg border border-white/70 px-4 py-2 font-bold text-white hover:bg-white/15"
            onClick={() => signOut(auth)}
          >
            Sign out
          </button>
        )}
      </header>
      {screen()}
    </main>
  )
}