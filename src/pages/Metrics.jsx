import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import api from '../api'
import { Card, EmptyState } from '../components/UI'
import './Metrics.css'

const COLORS = ['#6c5ce7', '#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6']

export default function Metrics() {
  const [metrics, setMetrics] = useState([])
  const [days, setDays] = useState(30)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.get(`/metrics/members?days=${days}`)
      .then((res) => setMetrics(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [days])

  if (loading) return <div className="page-loading">Carregando...</div>

  if (metrics.length === 0) {
    return <EmptyState icon="📈" title="Sem dados de métricas" description="As métricas aparecerão após a coleta automática de membros." />
  }

  // Preparar dados para o gráfico (agrupar por data)
  const chartDataMap = {}
  metrics.forEach((ch) => {
    ch.history.forEach((entry) => {
      const date = new Date(entry.recorded_at).toLocaleDateString('pt-BR')
      if (!chartDataMap[date]) chartDataMap[date] = { date }
      chartDataMap[date][ch.name] = entry.member_count
    })
  })
  const chartData = Object.values(chartDataMap).sort((a, b) => {
    const [da, ma, ya] = a.date.split('/')
    const [db, mb, yb] = b.date.split('/')
    return new Date(ya, ma - 1, da) - new Date(yb, mb - 1, db)
  })

  return (
    <div className="metrics-page">
      <div className="metrics-toolbar">
        <div className="period-selector">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              className={`period-btn ${days === d ? 'active' : ''}`}
              onClick={() => setDays(d)}
            >
              {d} dias
            </button>
          ))}
        </div>
      </div>

      {chartData.length > 0 && (
        <Card>
          <h3 className="card-title">Evolução de Membros</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3a" />
                <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                <YAxis stroke="#6b7280" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: '#1e2130',
                    border: '1px solid #2a2d3a',
                    borderRadius: '8px',
                    color: '#e8e8ed',
                  }}
                />
                <Legend />
                {metrics.map((ch, i) => (
                  <Line
                    key={ch.telegram_id}
                    type="monotone"
                    dataKey={ch.name}
                    stroke={COLORS[i % COLORS.length]}
                    strokeWidth={2}
                    dot={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      <Card>
        <h3 className="card-title">Canais por Membros</h3>
        <div className="metrics-table">
          <div className="metrics-header">
            <span>Canal</span>
            <span>Membros</span>
          </div>
          {metrics
            .sort((a, b) => b.current_count - a.current_count)
            .map((ch) => (
              <div key={ch.telegram_id} className="metrics-row">
                <span className="metrics-name">{ch.name}</span>
                <span className="metrics-count">{ch.current_count.toLocaleString()}</span>
              </div>
            ))}
        </div>
      </Card>
    </div>
  )
}
