import { useState, useEffect } from 'react'
import api from '../api'
import { Card, Button, Input, StatusBadge, Toast } from '../components/UI'
import { useToast } from '../hooks/useToast'
import './FormPage.css'

export default function SourceChannel() {
  const [telegramId, setTelegramId] = useState('')
  const [source, setSource] = useState(null)
  const [verifyResult, setVerifyResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const { toast, showToast, hideToast } = useToast()

  useEffect(() => {
    api.get('/source-channel')
      .then((res) => {
        setSource(res.data)
        setTelegramId(String(res.data.telegram_id))
      })
      .catch(() => {})
  }, [])

  const handleSave = async () => {
    if (!telegramId.trim()) return
    setSaving(true)
    try {
      const res = await api.put('/source-channel', { telegram_id: parseInt(telegramId) })
      setSource(res.data)
      showToast('Canal central salvo')
    } catch (err) {
      showToast('Erro ao salvar', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleVerify = async () => {
    setLoading(true)
    setVerifyResult(null)
    try {
      const res = await api.post('/source-channel/verify')
      setVerifyResult(res.data)
      if (res.data.success) {
        setSource((prev) => ({ ...prev, name: res.data.name, bot_is_admin: res.data.bot_is_admin }))
        showToast(`Verificado: ${res.data.name}`)
      } else {
        showToast(res.data.message, 'error')
      }
    } catch {
      showToast('Erro ao verificar', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Remover o canal central?')) return
    try {
      await api.delete('/source-channel')
      setSource(null)
      setTelegramId('')
      setVerifyResult(null)
      showToast('Canal central removido')
    } catch {
      showToast('Erro ao remover', 'error')
    }
  }

  return (
    <div className="form-page">
      {source && (
        <Card>
          <h3 className="card-title">Canal Central Atual</h3>
          <div className="status-row">
            <StatusBadge status={source.bot_is_admin ? 'online' : 'offline'} />
            <span className="status-detail">
              {source.name || `ID: ${source.telegram_id}`}
            </span>
          </div>
        </Card>
      )}

      <Card>
        <h3 className="card-title">Configurar Canal Central</h3>
        <p className="card-description">
          Este é o canal privado de onde o bot encaminha a postagem de divulgação.
          O bot precisa ser admin neste canal.
        </p>
        <div className="form-group">
          <Input
            label="Telegram ID do Canal"
            value={telegramId}
            onChange={(e) => setTelegramId(e.target.value)}
            placeholder="-1001234567890"
          />
        </div>
        <div className="form-actions">
          <Button onClick={handleSave} loading={saving}>Salvar</Button>
          <Button variant="secondary" onClick={handleVerify} loading={loading}>Verificar Permissões</Button>
          {source && <Button variant="danger" onClick={handleDelete}>Remover</Button>}
        </div>

        {verifyResult && (
          <div className={`verify-result ${verifyResult.success ? 'success' : 'error'}`}>
            <p>{verifyResult.success ? `✅ ${verifyResult.name}` : `❌ ${verifyResult.message}`}</p>
            {verifyResult.success && (
              <div className="permissions-grid">
                <span className="perm-item">{verifyResult.bot_is_admin ? '✅' : '❌'} Admin</span>
                <span className="perm-item">{verifyResult.can_post ? '✅' : '❌'} Postar</span>
                <span className="perm-item">{verifyResult.can_delete ? '✅' : '❌'} Deletar</span>
                <span className="perm-item">{verifyResult.can_pin ? '✅' : '❌'} Fixar</span>
              </div>
            )}
          </div>
        )}
      </Card>

      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  )
}
