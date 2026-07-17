import { useState, useEffect } from 'react'
import api from '../api'
import { Card, Button, Input, Toggle, Toast } from '../components/UI'
import { useToast } from '../hooks/useToast'
import './FormPage.css'
import './DispatchConfig.css'

const DAYS_OPTIONS = [
  { value: 'mon', label: 'Seg' },
  { value: 'tue', label: 'Ter' },
  { value: 'wed', label: 'Qua' },
  { value: 'thu', label: 'Qui' },
  { value: 'fri', label: 'Sex' },
  { value: 'sat', label: 'Sáb' },
  { value: 'sun', label: 'Dom' },
]

export default function DispatchConfig() {
  const [config, setConfig] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [dispatching, setDispatching] = useState(false)
  const [cleaning, setCleaning] = useState(false)
  const { toast, showToast, hideToast } = useToast()

  useEffect(() => {
    api.get('/dispatch/config')
      .then((res) => setConfig(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await api.put('/dispatch/config', config)
      setConfig(res.data)
      showToast('Configuração salva')
    } catch {
      showToast('Erro ao salvar', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDispatch = async () => {
    if (!confirm('Iniciar disparo manual agora?')) return
    setDispatching(true)
    try {
      const res = await api.post('/dispatch/trigger')
      showToast(res.data.message, res.data.success ? 'success' : 'error')
    } catch {
      showToast('Erro ao disparar', 'error')
    } finally {
      setDispatching(false)
    }
  }

  const handleCleanup = async () => {
    if (!confirm('Iniciar limpeza manual agora?')) return
    setCleaning(true)
    try {
      const res = await api.post('/dispatch/cleanup')
      showToast(res.data.message)
    } catch {
      showToast('Erro ao limpar', 'error')
    } finally {
      setCleaning(false)
    }
  }

  const toggleDay = (dayList, day) => {
    const days = dayList ? dayList.split(',') : []
    if (days.includes(day)) {
      return days.filter((d) => d !== day).join(',')
    }
    return [...days, day].join(',')
  }

  if (loading) return <div className="page-loading">Carregando...</div>
  if (!config) return null

  return (
    <div className="form-page">
      <Card>
        <h3 className="card-title">Ações Manuais</h3>
        <div className="form-actions">
          <Button variant="success" onClick={handleDispatch} loading={dispatching}>
            🚀 Disparo Manual
          </Button>
          <Button variant="secondary" onClick={handleCleanup} loading={cleaning}>
            🗑️ Limpeza Manual
          </Button>
        </div>
      </Card>

      <Card>
        <h3 className="card-title">Modo de Disparo</h3>
        <div className="mode-selector">
          <label className={`mode-option ${config.mode === 'broadcast' ? 'active' : ''}`}>
            <input
              type="radio"
              value="broadcast"
              checked={config.mode === 'broadcast'}
              onChange={() => setConfig({ ...config, mode: 'broadcast' })}
            />
            <span className="mode-check">{config.mode === 'broadcast' ? '●' : '○'}</span>
            <span className="mode-icon">📡</span>
            <span className="mode-label">Broadcast</span>
            <span className="mode-desc">Encaminha para todos os canais ativos</span>
          </label>
          <label className={`mode-option ${config.mode === 'single_channel' ? 'active' : ''}`}>
            <input
              type="radio"
              value="single_channel"
              checked={config.mode === 'single_channel'}
              onChange={() => setConfig({ ...config, mode: 'single_channel' })}
            />
            <span className="mode-check">{config.mode === 'single_channel' ? '●' : '○'}</span>
            <span className="mode-icon">🎯</span>
            <span className="mode-label">Canal Oficial</span>
            <span className="mode-desc">Encaminha apenas para um canal</span>
          </label>
        </div>

        {config.mode === 'single_channel' && (
          <div className="form-group">
            <Input
              label="Telegram ID do Canal Oficial"
              value={config.target_channel || ''}
              onChange={(e) => setConfig({ ...config, target_channel: parseInt(e.target.value) || null })}
              placeholder="-1001234567890"
            />
          </div>
        )}
      </Card>

      <Card>
        <h3 className="card-title">Mensagem e Pasta</h3>
        <div className="form-row">
          <Input
            label="ID da Mensagem"
            type="number"
            value={config.message_id || ''}
            onChange={(e) => setConfig({ ...config, message_id: parseInt(e.target.value) || null })}
            placeholder="ID da postagem no canal central"
          />
          <Input
            label="Link da Pasta"
            value={config.folder_link || ''}
            onChange={(e) => setConfig({ ...config, folder_link: e.target.value })}
            placeholder="https://t.me/addlist/..."
          />
        </div>
      </Card>

      <Card>
        <h3 className="card-title">Agenda de Disparo</h3>
        <Toggle
          label="Disparos automáticos ativos"
          checked={config.is_active}
          onChange={() => setConfig({ ...config, is_active: !config.is_active })}
        />

        <div className="days-selector">
          <label className="ui-label">Dias de disparo</label>
          <div className="days-grid">
            {DAYS_OPTIONS.map((d) => (
              <button
                key={d.value}
                className={`day-btn ${config.schedule_days?.includes(d.value) ? 'active' : ''}`}
                onClick={() => setConfig({ ...config, schedule_days: toggleDay(config.schedule_days, d.value) })}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <div className="form-row">
          <Input
            label="Hora"
            type="number"
            min="0"
            max="23"
            value={config.schedule_hour}
            onChange={(e) => setConfig({ ...config, schedule_hour: parseInt(e.target.value) || 0 })}
          />
          <Input
            label="Minuto"
            type="number"
            min="0"
            max="59"
            value={config.schedule_minute}
            onChange={(e) => setConfig({ ...config, schedule_minute: parseInt(e.target.value) || 0 })}
          />
        </div>
      </Card>

      <Card>
        <h3 className="card-title">Limpeza Automática</h3>
        <Toggle
          label="Apagar mensagens automaticamente"
          checked={config.auto_delete}
          onChange={() => setConfig({ ...config, auto_delete: !config.auto_delete })}
        />
        <Toggle
          label="Fixar mensagens ao encaminhar"
          checked={config.auto_pin}
          onChange={() => setConfig({ ...config, auto_pin: !config.auto_pin })}
        />

        {config.auto_delete && (
          <>
            <div className="days-selector">
              <label className="ui-label">Dias de limpeza</label>
              <div className="days-grid">
                {DAYS_OPTIONS.map((d) => (
                  <button
                    key={d.value}
                    className={`day-btn ${config.cleanup_days?.includes(d.value) ? 'active' : ''}`}
                    onClick={() => setConfig({ ...config, cleanup_days: toggleDay(config.cleanup_days, d.value) })}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="form-row">
              <Input
                label="Hora"
                type="number"
                min="0"
                max="23"
                value={config.cleanup_hour}
                onChange={(e) => setConfig({ ...config, cleanup_hour: parseInt(e.target.value) || 0 })}
              />
              <Input
                label="Minuto"
                type="number"
                min="0"
                max="59"
                value={config.cleanup_minute}
                onChange={(e) => setConfig({ ...config, cleanup_minute: parseInt(e.target.value) || 0 })}
              />
            </div>
          </>
        )}
      </Card>

      <div className="form-actions">
        <Button onClick={handleSave} loading={saving}>Salvar Configurações</Button>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  )
}