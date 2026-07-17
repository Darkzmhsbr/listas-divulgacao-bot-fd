import { useState, useEffect } from 'react'
import api from '../api'
import { Card, Button, Input, StatusBadge, Toast } from '../components/UI'
import { useToast } from '../hooks/useToast'
import './FormPage.css'

export default function BotConfig() {
  const [token, setToken] = useState('')
  const [config, setConfig] = useState(null)
  const [verifyResult, setVerifyResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const { toast, showToast, hideToast } = useToast()

  useEffect(() => {
    api.get('/bot').then((res) => setConfig(res.data)).catch(() => {})
  }, [])

  const handleSave = async () => {
    if (!token.trim()) return
    setSaving(true)
    try {
      const res = await api.put('/bot', { bot_token: token })
      setConfig(res.data)
      showToast('Token salvo com sucesso')
    } catch {
      showToast('Erro ao salvar token', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleVerify = async () => {
    setLoading(true)
    setVerifyResult(null)
    try {
      const res = await api.post('/bot/verify')
      setVerifyResult(res.data)
      if (res.data.success) {
        setConfig((prev) => ({ ...prev, bot_username: res.data.bot_username, is_active: true }))
        showToast(`Bot verificado: @${res.data.bot_username}`)
      } else {
        showToast(res.data.message, 'error')
      }
    } catch {
      showToast('Erro ao verificar bot', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="form-page">
      <Card>
        <h3 className="card-title">Status do Bot</h3>
        <div className="status-row">
          <StatusBadge status={config?.is_active ? 'online' : 'offline'} />
          {config?.bot_username && (
            <span className="status-detail">@{config.bot_username}</span>
          )}
        </div>
      </Card>

      <Card>
        <h3 className="card-title">Token do Bot</h3>
        <p className="card-description">
          Cole o token do seu bot obtido com o @BotFather no Telegram.
        </p>
        <div className="form-group">
          <Input
            label="Bot Token"
            type="password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="1234567890:AABBccDDee..."
          />
        </div>
        <div className="form-actions">
          <Button onClick={handleSave} loading={saving}>Salvar Token</Button>
          <Button variant="secondary" onClick={handleVerify} loading={loading}>Verificar</Button>
        </div>

        {verifyResult && (
          <div className={`verify-result ${verifyResult.success ? 'success' : 'error'}`}>
            {verifyResult.success
              ? `✅ Bot válido: @${verifyResult.bot_username}`
              : `❌ ${verifyResult.message}`
            }
          </div>
        )}
      </Card>

      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  )
}
