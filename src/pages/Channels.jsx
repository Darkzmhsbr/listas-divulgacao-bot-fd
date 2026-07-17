import { useState, useEffect } from 'react'
import api from '../api'
import { Card, Button, Input, StatusBadge, EmptyState, Toast } from '../components/UI'
import { useToast } from '../hooks/useToast'
import './Channels.css'

export default function Channels() {
  const [channels, setChannels] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ telegram_id: '', name: '', link: '', type: 'channel' })
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const { toast, showToast, hideToast } = useToast()

  const loadChannels = () => {
    api.get('/channels')
      .then((res) => setChannels(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadChannels() }, [])

  const handleSubmit = async () => {
    if (!form.telegram_id || !form.name) return
    setSaving(true)
    try {
      if (editingId) {
        await api.put(`/channels/${editingId}`, {
          name: form.name,
          link: form.link,
          type: form.type,
        })
        showToast('Canal atualizado')
      } else {
        await api.post('/channels', {
          ...form,
          telegram_id: parseInt(form.telegram_id),
        })
        showToast('Canal adicionado')
      }
      setShowForm(false)
      setEditingId(null)
      setForm({ telegram_id: '', name: '', link: '', type: 'channel' })
      loadChannels()
    } catch (err) {
      showToast(err.response?.data?.detail || 'Erro ao salvar', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (ch) => {
    setEditingId(ch.id)
    setForm({
      telegram_id: String(ch.telegram_id),
      name: ch.name,
      link: ch.link || '',
      type: ch.type,
    })
    setShowForm(true)
  }

  const handleDelete = async (ch) => {
    if (!confirm(`Remover ${ch.name}?`)) return
    try {
      await api.delete(`/channels/${ch.id}`)
      showToast('Canal removido')
      loadChannels()
    } catch {
      showToast('Erro ao remover', 'error')
    }
  }

  const handleToggleStatus = async (ch) => {
    const newStatus = ch.status === 'active' ? 'inactive' : 'active'
    try {
      await api.put(`/channels/${ch.id}`, { status: newStatus })
      showToast(`Canal ${newStatus === 'active' ? 'ativado' : 'desativado'}`)
      loadChannels()
    } catch {
      showToast('Erro ao alterar status', 'error')
    }
  }

  const handleVerify = async (ch) => {
    try {
      const res = await api.post(`/channels/${ch.id}/verify`)
      if (res.data.success) {
        showToast(`✅ ${res.data.message}`)
      } else {
        showToast(`❌ ${res.data.message}`, 'error')
      }
      loadChannels()
    } catch {
      showToast('Erro ao verificar', 'error')
    }
  }

  const handleBulkVerify = async () => {
    showToast('Verificando todos os canais...', 'info')
    try {
      const res = await api.post('/channels/bulk-verify')
      showToast(`Verificados: ${res.data.verified} ✅ | Erros: ${res.data.errors} ❌`)
      loadChannels()
    } catch {
      showToast('Erro na verificação em massa', 'error')
    }
  }

  const filtered = channels.filter((ch) =>
    ch.name.toLowerCase().includes(filter.toLowerCase()) ||
    String(ch.telegram_id).includes(filter)
  )

  if (loading) return <div className="page-loading">Carregando...</div>

  return (
    <div className="channels-page">
      <div className="channels-toolbar">
        <Input
          placeholder="Buscar por nome ou ID..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <div className="channels-toolbar-actions">
          <Button variant="secondary" onClick={handleBulkVerify}>Verificar Todos</Button>
          <Button onClick={() => { setShowForm(true); setEditingId(null); setForm({ telegram_id: '', name: '', link: '', type: 'channel' }) }}>
            + Adicionar Canal
          </Button>
        </div>
      </div>

      {showForm && (
        <Card className="channel-form">
          <h3 className="card-title">{editingId ? 'Editar Canal' : 'Novo Canal'}</h3>
          <div className="form-row">
            <Input
              label="Telegram ID"
              value={form.telegram_id}
              onChange={(e) => setForm({ ...form, telegram_id: e.target.value })}
              placeholder="-1001234567890"
              disabled={!!editingId}
            />
            <Input
              label="Nome"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Nome do canal"
            />
          </div>
          <div className="form-row">
            <Input
              label="Link (opcional)"
              value={form.link}
              onChange={(e) => setForm({ ...form, link: e.target.value })}
              placeholder="t.me/seucanal"
            />
            <div className="ui-field">
              <label className="ui-label">Tipo</label>
              <select className="ui-input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="channel">Canal</option>
                <option value="group">Grupo</option>
              </select>
            </div>
          </div>
          <div className="form-actions">
            <Button onClick={handleSubmit} loading={saving}>
              {editingId ? 'Salvar' : 'Adicionar'}
            </Button>
            <Button variant="secondary" onClick={() => { setShowForm(false); setEditingId(null) }}>
              Cancelar
            </Button>
          </div>
        </Card>
      )}

      {filtered.length === 0 ? (
        <EmptyState icon="📢" title="Nenhum canal cadastrado" description="Adicione canais para começar a usar o sistema de disparo." />
      ) : (
        <div className="channels-list">
          {filtered.map((ch) => (
            <Card key={ch.id} className="channel-item">
              <div className="channel-info">
                <div className="channel-name-row">
                  <h4 className="channel-name">{ch.name}</h4>
                  <StatusBadge status={ch.status} />
                </div>
                <div className="channel-meta">
                  <span>ID: <code>{ch.telegram_id}</code></span>
                  <span>👥 {ch.member_count.toLocaleString()}</span>
                  <span>{ch.type === 'channel' ? '📢 Canal' : '👥 Grupo'}</span>
                  {ch.bot_is_admin && <span>🤖 Admin</span>}
                </div>
                {ch.link && <span className="channel-link">{ch.link}</span>}
                {ch.error_reason && <span className="channel-error">❌ {ch.error_reason}</span>}
              </div>
              <div className="channel-actions">
                <Button size="sm" variant="secondary" onClick={() => handleVerify(ch)}>Verificar</Button>
                <Button size="sm" variant="secondary" onClick={() => handleToggleStatus(ch)}>
                  {ch.status === 'active' ? 'Desativar' : 'Ativar'}
                </Button>
                <Button size="sm" variant="secondary" onClick={() => handleEdit(ch)}>Editar</Button>
                <Button size="sm" variant="danger" onClick={() => handleDelete(ch)}>Remover</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  )
}
