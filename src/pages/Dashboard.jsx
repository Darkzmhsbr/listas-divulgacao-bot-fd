import { useState, useEffect } from 'react'
import api from '../api'
import { Card, StatusBadge } from '../components/UI'
import './Dashboard.css'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/summary')
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="page-loading">Carregando...</div>
  if (!data) return <div className="page-loading">Erro ao carregar dados</div>

  return (
    <div className="dashboard">
      <div className="dashboard-cards">
        <Card className="stat-card">
          <span className="stat-icon">📡</span>
          <div className="stat-info">
            <span className="stat-value">{data.active_channels}</span>
            <span className="stat-label">Canais Ativos</span>
          </div>
        </Card>

        <Card className="stat-card">
          <span className="stat-icon">📢</span>
          <div className="stat-info">
            <span className="stat-value">{data.total_channels}</span>
            <span className="stat-label">Total de Canais</span>
          </div>
        </Card>

        <Card className="stat-card">
          <span className="stat-icon">👥</span>
          <div className="stat-info">
            <span className="stat-value">{data.total_members.toLocaleString()}</span>
            <span className="stat-label">Total de Membros</span>
          </div>
        </Card>

        <Card className="stat-card">
          <span className="stat-icon">🤖</span>
          <div className="stat-info">
            <StatusBadge status={data.bot_connected ? 'online' : 'offline'} />
            <span className="stat-label">
              {data.bot_username ? `@${data.bot_username}` : 'Bot'}
            </span>
          </div>
        </Card>
      </div>

      <div className="dashboard-grid">
        <Card>
          <h3 className="card-title">Próximo Disparo</h3>
          <p className="card-value">
            {data.next_dispatch_info || 'Não agendado'}
          </p>
        </Card>

        <Card>
          <h3 className="card-title">Último Disparo</h3>
          {data.last_dispatch ? (
            <div className="last-dispatch">
              <p className="card-value">
                ✅ {data.last_dispatch.success_count} &nbsp;
                ❌ {data.last_dispatch.fail_count}
              </p>
              <p className="card-subtitle">
                {new Date(data.last_dispatch.started_at).toLocaleString('pt-BR')}
              </p>
              <p className="card-subtitle">
                Tipo: {data.last_dispatch.dispatch_type} | Modo: {data.last_dispatch.mode}
              </p>
            </div>
          ) : (
            <p className="card-subtitle">Nenhum disparo realizado</p>
          )}
        </Card>
      </div>
    </div>
  )
}
