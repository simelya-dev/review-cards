import { useState } from 'react'
import { supabase } from './supabaseClient'

export default function Auth() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleGoogleLogin() {
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    })

    if (error) {
      setError('Não foi possível conectar com o Google. Tente novamente.')
      setLoading(false)
    }
  }

  return (
    <div className="page-bg auth-wrapper">
      <div className="panel auth-card">
        <span className="badge">📚 Review Cards</span>
        <h1>Bem-vindo ao Review Cards</h1>
        <p className="subtitle">
          Entre com sua conta Google para salvar suas matérias, cards e agenda na nuvem.
        </p>

        <button
          type="button"
          className="btn-google"
          onClick={handleGoogleLogin}
          disabled={loading}
        >
          <span className="google-g">G</span>
          {loading ? 'Redirecionando...' : 'Continuar com Google'}
        </button>
        <p className="subtitle" style={{ marginTop: '0.75rem', fontSize: '0.82rem' }}>
            Se for seu primeiro acesso, criaremos sua conta automaticamente.
          </p>

        {error && <p className="auth-message">{error}</p>}
      </div>
    </div>
  )
}