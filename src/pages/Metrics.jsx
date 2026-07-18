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
import { useState, useEffect } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts'
import api from '../api'
import { Card, EmptyState } from '../components/UI'
import './Metrics.css'

const COLORS = ['#6c5ce7', '#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6']

// ===================== CUSTOM TOOLTIP =====================

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null
  return (
    <div className="metrics-tooltip">
      <div className="metrics-tooltip-date">{label}</div>
      {payload.map((entry, i) => (
        <div key={i} className="metrics-tooltip-row">
          <span className="metrics-tooltip-dot" style={{ background: entry.color }} />
          <span className="metrics-tooltip-name">{entry.dataKey}</span>
          <span className="metrics-tooltip-value">{entry.value?.toLocaleString()}</span>
        </div>
      ))}
    </div>
  )
}

// ===================== TOP GROWTH TABLE =====================

function TopGrowthTable({ topGrowth }) {
  if (!topGrowth || !topGrowth.channels || topGrowth.channels.length === 0) {
    return null
  }

  const maxGrowth = Math.max(...topGrowth.channels.map((c) => Math.abs(c.growth)), 1)

  return (
    <Card className="top-growth-metrics-card metrics-fade-in">
      <div className="top-growth-metrics-header">
        <h3 className="card-title">🏆 Top 10 — Crescimento no Último Disparo</h3>
        {topGrowth.is_live && (
          <span className="metrics-live-badge">
            <span className="metrics-live-dot" />
            AO VIVO
          </span>
        )}
        {topGrowth.cleanup_done && (
          <span className="metrics-cleanup-badge">Limpeza concluída</span>
        )}
      </div>
      {topGrowth.dispatch_started_at && (
        <p className="top-growth-metrics-sub">
          Desde o disparo de {new Date(topGrowth.dispatch_started_at).toLocaleString('pt-BR')}
        </p>
      )}
      <div className="top-growth-table">
        <div className="top-growth-table-header">
          <span className="tg-col-rank">#</span>
          <span className="tg-col-name">Canal</span>
          <span className="tg-col-before">Antes</span>
          <span className="tg-col-now">Agora</span>
          <span className="tg-col-growth">Crescimento</span>
          <span className="tg-col-bar"></span>
        </div>
        {topGrowth.channels.map((entry, i) => {
          const barWidth = maxGrowth > 0 ? Math.max((Math.abs(entry.growth) / maxGrowth) * 100, 4) : 4
          const isPositive = entry.growth >= 0
          return (
            <div
              key={entry.telegram_id}
              className="top-growth-table-row"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <span className="tg-col-rank tg-rank-number">{i + 1}</span>
              <span className="tg-col-name tg-name-text">{entry.name}</span>
              <span className="tg-col-before">{entry.members_before.toLocaleString()}</span>
              <span className="tg-col-now">{entry.members_now.toLocaleString()}</span>
              <span className={`tg-col-growth tg-growth-value ${isPositive ? 'positive' : 'negative'}`}>
                {isPositive ? '+' : ''}{entry.growth} ({Math.abs(entry.growth_percent)}%)
              </span>
              <span className="tg-col-bar">
                <div className="tg-bar-track">
                  <div
                    className={`tg-bar-fill ${isPositive ? 'positive' : 'negative'}`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
              </span>
            </div>
          )
        })}
      </div>
    </Card>
  )
}

// ===================== METRICS PAGE =====================

export default function Metrics() {
  const [metrics, setMetrics] = useState([])
  const [topGrowth, setTopGrowth] = useState(null)
  const [days, setDays] = useState(30)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.get(`/metrics/members?days=${days}`)
      .then((res) => setMetrics(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [days])

  // Buscar top growth (com polling a cada 60s)
  useEffect(() => {
    const fetchGrowth = () => {
      api.get('/metrics/top-growth?limit=10')
        .then((res) => setTopGrowth(res.data))
        .catch(console.error)
    }
    fetchGrowth()
    const interval = setInterval(fetchGrowth, 60000)
    return () => clearInterval(interval)
  }, [])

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
        <Card className="metrics-fade-in">
          <h3 className="card-title">Evolução de Membros</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={380}>
              <AreaChart data={chartData}>
                <defs>
                  {metrics.map((ch, i) => (
                    <linearGradient key={`grad-${ch.telegram_id}`} id={`gradient-${i}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={COLORS[i % COLORS.length]} stopOpacity={0.35} />
                      <stop offset="95%" stopColor={COLORS[i % COLORS.length]} stopOpacity={0.02} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis
                  dataKey="date"
                  stroke="#6b7280"
                  fontSize={12}
                  tickLine={false}
                  axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
                />
                <YAxis
                  stroke="#6b7280"
                  fontSize={12}
                  tickLine={false}
                  axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
                  tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  wrapperStyle={{ paddingTop: '16px', fontSize: '13px' }}
                />
                {metrics.map((ch, i) => (
                  <Area
                    key={ch.telegram_id}
                    type="monotone"
                    dataKey={ch.name}
                    stroke={COLORS[i % COLORS.length]}
                    strokeWidth={2.5}
                    fill={`url(#gradient-${i})`}
                    dot={false}
                    activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {/* ===== TOP 10 GROWTH ===== */}
      <TopGrowthTable topGrowth={topGrowth} />

      {/* ===== CHANNEL TABLE ===== */}
      <Card className="metrics-fade-in">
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