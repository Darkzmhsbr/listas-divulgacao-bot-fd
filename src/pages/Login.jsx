import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Button, Input } from '../components/UI'
import './Login.css'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(username, password)
      navigate('/dashboard')
    } catch (err) {
      // DIAGNÓSTICO TEMPORÁRIO: antes o catch era genérico e sempre
      // mostrava "Usuário ou senha inválidos", mesmo quando o erro real
      // era de rede/CORS/servidor fora do ar (status indefinido). Agora
      // mostramos o motivo real para facilitar identificar o problema.
      // Depois que o backend estiver 100% estável, pode voltar a
      // simplificar esta mensagem se preferir.
      if (!err.response) {
        // Sem resposta do servidor: rede, CORS bloqueado, ou backend fora do ar
        setError(
          `Não foi possível conectar ao servidor (${err.message || 'erro de rede'}). ` +
          'Verifique se o backend está online e se a URL da API está correta.'
        )
      } else if (err.response.status === 401) {
        setError('Usuário ou senha inválidos')
      } else {
        setError(
          `Erro do servidor (status ${err.response.status}): ` +
          `${err.response.data?.detail || 'erro desconhecido'}`
        )
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <span className="login-icon">📢</span>
          <h1>Listas de Divulgação</h1>
          <p>Painel de Controle v2</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <Input
            label="Usuário"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="admin"
            autoFocus
          />
          <Input
            label="Senha"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
          {error && <p className="login-error">{error}</p>}
          <Button type="submit" loading={loading} className="login-btn">
            Entrar
          </Button>
        </form>
      </div>
    </div>
  )
}