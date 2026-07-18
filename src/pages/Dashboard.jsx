import { useState, useEffect, useRef } from 'react'
import api from '../api'
import { Card, StatusBadge } from '../components/UI'
import './Dashboard.css'

// ===================== ANIMATED COUNTER =====================

function AnimatedNumber({ value, duration = 800 }) {
  const [display, setDisplay] = useState(0)
  const prevRef = useRef(0)

  useEffect(() => {
    const from = prevRef.current
    const to = value
    if (from === to) {
      setDisplay(to)
      return
    }
    const start = performance.now()
    let raf
    const step = (now) => {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      // easeOutExpo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress)
      const current = Math.round(from + (to - from) * eased)
      setDisplay(current)
      if (progress < 1) {
        raf = requestAnimationFrame(step)
      } else {
        prevRef.current = to
      }
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value, duration])

  return <>{display.toLocaleString()}</>
}

// ===================== GROWTH BAR =====================

function GrowthBar({ entry, maxGrowth, rank }) {
  const barWidth = maxGrowth > 0 ? Math.max((entry.growth / maxGrowth) * 100, 4) : 4
  const isPositive = entry.growth >= 0

  return (
    <div className="growth-row" style={{ animationDelay: `${rank * 80}ms` }}>
      <div className="growth-rank">#{rank + 1}</div>
      <div className="growth-info">
        <span className="growth-name">{entry.name}</span>
        <div className="growth-bar-track">
          <div
            className={`growth-bar-fill ${isPositive ? 'positive' : 'negative'}`}
            style={{ width: `${barWidth}%` }}
          />
        </div>
      </div>
      <div className="growth-numbers">
        <span className={`growth-delta ${isPositive ? 'positive' : 'negative'}`}>
          {isPositive ? '+' : ''}{entry.growth}
        </span>
        <span className="growth-percent">
          {isPositive ? '↑' : '↓'} {Math.abs(entry.growth_percent)}%
        </span>
      </div>
    </div>
  )
}

// ===================== DASHBOARD =====================

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  // Polling a cada 60s para manter top_growth atualizado em tempo real
  useEffect(() => {
    const fetchData = () => {
      api.get('/dashboard/summary')
        .then((res) => setData(res.data))
        .catch(console.error)
        .finally(() => setLoading(false))
    }

    fetchData()
    const interval = setInterval(fetchData, 60000)
    return () => clearInterval(interval)
  }, [])

  if (loading) return <div className="page-loading">Carregando...</div>
  if (!data) return <div className="page-loading">Erro ao carregar dados</div>

  const topGrowth = data.top_growth
  const maxGrowth = topGrowth?.channels?.length
    ? Math.max(...topGrowth.channels.map((c) => Math.abs(c.growth)), 1)
    : 1

  return (
    <div className="dashboard">
      {/* ===== STAT CARDS ===== */}
      <div className="dashboard-cards">
        <Card className="stat-card stat-card--interactive">
          <div className="stat-icon-wrap stat-icon-wrap--purple">
            <span className="stat-icon">📡</span>
          </div>
          <div className="stat-info">
            <span className="stat-value">
              <AnimatedNumber value={data.active_channels} />
            </span>
            <span className="stat-label">Canais Ativos</span>
          </div>
        </Card>

        <Card className="stat-card stat-card--interactive">
          <div className="stat-icon-wrap stat-icon-wrap--pink">
            <span className="stat-icon">📢</span>
          </div>
          <div className="stat-info">
            <span className="stat-value">
              <AnimatedNumber value={data.total_channels} />
            </span>
            <span className="stat-label">Total de Canais</span>
          </div>
        </Card>

        <Card className="stat-card stat-card--interactive">
          <div className="stat-icon-wrap stat-icon-wrap--blue">
            <span className="stat-icon">👥</span>
          </div>
          <div className="stat-info">
            <span className="stat-value">
              <AnimatedNumber value={data.total_members} />
            </span>
            <span className="stat-label">Total de Membros</span>
          </div>
        </Card>

        <Card className="stat-card stat-card--interactive">
          <div className="stat-icon-wrap stat-icon-wrap--green">
            <span className="stat-icon">🤖</span>
          </div>
          <div className="stat-info">
            <StatusBadge status={data.bot_connected ? 'online' : 'offline'} />
            <span className="stat-label">
              {data.bot_username ? `@${data.bot_username}` : 'Bot'}
            </span>
          </div>
        </Card>
      </div>

      {/* ===== SECONDARY STATS ROW ===== */}
      <div className="dashboard-stats-row">
        <Card className="mini-stat mini-stat--interactive">
          <span className="mini-stat-icon">🚀</span>
          <div className="mini-stat-content">
            <span className="mini-stat-value">
              <AnimatedNumber value={data.total_dispatches} />
            </span>
            <span className="mini-stat-label">Disparos Realizados</span>
          </div>
        </Card>

        <Card className="mini-stat mini-stat--interactive">
          <span className="mini-stat-icon">✅</span>
          <div className="mini-stat-content">
            <span className="mini-stat-value">{data.success_rate}%</span>
            <span className="mini-stat-label">Taxa de Sucesso (30d)</span>
          </div>
        </Card>

        <Card className="mini-stat mini-stat--interactive">
          <span className="mini-stat-icon">⚠️</span>
          <div className="mini-stat-content">
            <span className="mini-stat-value mini-stat-value--warn">
              <AnimatedNumber value={data.error_channels} />
            </span>
            <span className="mini-stat-label">Canais com Erro</span>
          </div>
        </Card>

        <Card className="mini-stat mini-stat--interactive">
          <span className="mini-stat-icon">📈</span>
          <div className="mini-stat-content">
            <span className={`mini-stat-value ${data.network_growth_7d >= 0 ? 'mini-stat-value--up' : 'mini-stat-value--down'}`}>
              {data.network_growth_7d >= 0 ? '+' : ''}
              <AnimatedNumber value={data.network_growth_7d} />
            </span>
            <span className="mini-stat-label">Crescimento da Rede (7d)</span>
          </div>
        </Card>
      </div>

      {/* ===== MAIN GRID ===== */}
      <div className="dashboard-grid">
        <Card className="dash-card--interactive">
          <h3 className="card-title">Próximo Disparo</h3>
          <p className="card-value">
            {data.next_dispatch_info || 'Não agendado'}
          </p>
        </Card>

        <Card className="dash-card--interactive">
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

      {/* ===== TOP GROWTH ===== */}
      {topGrowth && topGrowth.channels && topGrowth.channels.length > 0 && (
        <Card className="top-growth-card dash-card--interactive">
          <div className="top-growth-header">
            <h3 className="card-title">🏆 Top 5 — Maior Crescimento</h3>
            {topGrowth.is_live && (
              <span className="live-badge">
                <span className="live-dot" />
                AO VIVO
              </span>
            )}
            {topGrowth.cleanup_done && (
              <span className="cleanup-badge">Limpeza concluída</span>
            )}
          </div>
          {topGrowth.dispatch_started_at && (
            <p className="top-growth-subtitle">
              Desde o disparo de {new Date(topGrowth.dispatch_started_at).toLocaleString('pt-BR')}
            </p>
          )}
          <div className="growth-list">
            {topGrowth.channels.map((entry, i) => (
              <GrowthBar key={entry.telegram_id} entry={entry} maxGrowth={maxGrowth} rank={i} />
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}