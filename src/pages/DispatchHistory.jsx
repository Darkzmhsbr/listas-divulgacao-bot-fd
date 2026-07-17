import { useState, useEffect } from 'react'
import api from '../api'
import { Card, StatusBadge, EmptyState } from '../components/UI'
import './DispatchHistory.css'

export default function DispatchHistory() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState(null)
  const [detail, setDetail] = useState(null)

  useEffect(() => {
    api.get('/dispatch/history?limit=50')
      .then((res) => setLogs(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const toggleDetail = async (logId) => {
    if (expandedId === logId) {
      setExpandedId(null)
      setDetail(null)
      return
    }
    try {
      const res = await api.get(`/dispatch/history/${logId}`)
      setDetail(res.data)
      setExpandedId(logId)
    } catch {
      console.error('Erro ao carregar detalhes')
    }
  }

  if (loading) return <div className="page-loading">Carregando...</div>

  if (logs.length === 0) {
    return <EmptyState icon="📋" title="Nenhum disparo realizado" description="O histórico aparecerá aqui após o primeiro disparo." />
  }

  return (
    <div className="history-page">
      {logs.map((log) => (
        <Card key={log.id} className="history-item" onClick={() => toggleDetail(log.id)}>
          <div className="history-header">
            <div className="history-info">
              <span className="history-date">
                {new Date(log.started_at).toLocaleString('pt-BR')}
              </span>
              <span className="history-badges">
                <span className="history-badge type">{log.dispatch_type === 'auto' ? '⏰ Auto' : '👤 Manual'}</span>
                <span className="history-badge mode">{log.mode === 'broadcast' ? '📡 Broadcast' : '🎯 Canal Oficial'}</span>
              </span>
            </div>
            <div className="history-stats">
              <span className="stat-success">✅ {log.success_count}</span>
              <span className="stat-fail">❌ {log.fail_count}</span>
              {log.deactivated > 0 && <span className="stat-deactivated">🛑 {log.deactivated}</span>}
            </div>
          </div>

          {expandedId === log.id && detail && (
            <div className="history-detail">
              <h4>Detalhes ({detail.sent_messages.length} mensagens)</h4>
              <div className="detail-list">
                {detail.sent_messages.map((msg) => (
                  <div key={msg.id} className="detail-item">
                    <span className="detail-channel">{msg.channel_name || msg.channel_telegram_id}</span>
                    <span className="detail-status">
                      {msg.error ? (
                        <span className="detail-error">❌ {msg.error}</span>
                      ) : (
                        <span className="detail-ok">
                          ✅ Enviada
                          {msg.pinned && ' 📌'}
                          {msg.deleted && ' 🗑️'}
                        </span>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      ))}
    </div>
  )
}
