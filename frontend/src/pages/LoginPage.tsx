import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { api, ApiError } from '../lib/api'
import { Button } from '../components/ui/Button'
import { Field } from '../components/ui/Field'

export function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(undefined)
    try {
      await api.post('/api/auth/login', { username, password })
      await queryClient.invalidateQueries({ queryKey: ['me'] })
      navigate('/')
    } catch (err) {
      setError(err instanceof ApiError && err.status === 401 ? 'Identifiant ou mot de passe incorrect' : 'Connexion impossible')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="min-h-dvh grid place-items-center px-6">
      <form onSubmit={submit} className="w-full max-w-sm flex flex-col gap-5">
        <div className="mb-4">
          <p className="text-3xl font-semibold tracking-tight">ImmoTracker</p>
          <p className="text-muted mt-1">Votre patrimoine immobilier, en un coup d'œil.</p>
        </div>
        <Field label="Identifiant" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
        <Field label="Mot de passe" type="password" autoComplete="current-password" value={password}
               onChange={(e) => setPassword(e.target.value)} required />
        {error && <p role="alert" className="text-sm text-loss">{error}</p>}
        <Button type="submit" disabled={busy} className="h-12 mt-2">Se connecter</Button>
      </form>
    </main>
  )
}
