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

// ===================== SCHEDULE HELPERS =====================

const DAY_MAP_TO_NUM = { 'dom': 0, 'seg': 1, 'ter': 2, 'qua': 3, 'qui': 4, 'sex': 5, 'sáb': 6 }
const DAY_NUM_TO_ABBR = { 0: 'Dom', 1: 'Seg', 2: 'Ter', 3: 'Qua', 4: 'Qui', 5: 'Sex', 6: 'Sáb' }
const DAY_NUM_TO_FULL = { 0: 'Domingo', 1: 'Segunda', 2: 'Terça', 3: 'Quarta', 4: 'Quinta', 5: 'Sexta', 6: 'Sábado' }

/**
 * Parses "Seg, Qua, Sex às 20:30" into { days: ['Seg','Qua','Sex'], time: '20:30' }
 */
function parseScheduleInfo(info) {
  if (!info) return null
  const match = info.match(/^(.+?)\s+às\s+(\d{1,2}:\d{2})$/)
  if (!match) return null
  const days = match[1].split(',').map((d) => d.trim()).filter(Boolean)
  return { days, time: match[2] }
}

/**
 * Returns the next scheduled day abbreviation based on current day of week.
 */
function getNextScheduledDay(days) {
  const now = new Date()
  const currentDayNum = now.getDay() // 0=Dom, 1=Seg...
  const currentHour = now.getHours()
  const currentMinute = now.getMinutes()

  // Convert day abbreviations to numbers and sort
  const dayNums = days
    .map((d) => DAY_MAP_TO_NUM[d.toLowerCase()])
    .filter((n) => n !== undefined)
    .sort((a, b) => a - b)

  if (dayNums.length === 0) return null

  // Find the next day that is strictly after today,
  // or today itself if we haven't passed the time yet
  for (const dn of dayNums) {
    if (dn > currentDayNum) return DAY_NUM_TO_ABBR[dn]
  }
  // Wrap around to next week
  return DAY_NUM_TO_ABBR[dayNums[0]]
}

/**
 * Returns the day abbreviation from a date for the last dispatch label
 */
function getDayAbbrFromDate(dateStr) {
  const d = new Date(dateStr)
  return DAY_NUM_TO_ABBR[d.getDay()] || ''
}

function getTimeFromDate(dateStr) {
  const d = new Date(dateStr)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

// ===================== NEXT DISPATCH CONTENT =====================

function NextDispatchContent({ info }) {
  if (!info) {
    return <p className="card-value">Não agendado</p>
  }

  const parsed = parseScheduleInfo(info)
  if (!parsed) {
    return <p className="card-value">{info}</p>
  }

  const { days, time } = parsed
  const nextDay = getNextScheduledDay(days)

  return (
    <div className="next-dispatch-content">
      <div className="next-dispatch-main">
        <span className="next-dispatch-day">{nextDay}</span>
        <span className="next-dispatch-separator">—</span>
        <span className="next-dispatch-time">{time}</span>
      </div>
      <div className="next-dispatch-schedule">
        <span className="next-dispatch-schedule-label">Dias de disparo:</span>
        <div className="next-dispatch-days">
          {days.map((d) => {
            const isNext = d === nextDay
            const dayNum = DAY_MAP_TO_NUM[d.toLowerCase()]
            const currentDayNum = new Date().getDay()
            // "Past" = the day already happened this week (before today)
            const isPast = dayNum !== undefined && dayNum < currentDayNum
            return (
              <span
                key={d}
                className={`schedule-day-chip ${isNext ? 'schedule-day-chip--next' : ''} ${isPast ? 'schedule-day-chip--past' : ''}`}
              >
                {d}
              </span>
            )
          })}
          <span className="schedule-day-time">às {time}</span>
        </div>
      </div>
    </div>
  )
}

// ===================== LAST DISPATCH CONTENT =====================

function LastDispatchContent({ dispatch }) {
  const dayAbbr = getDayAbbrFromDate(dispatch.started_at)
  const time = getTimeFromDate(dispatch.started_at)
  const dateStr = new Date(dispatch.started_at).toLocaleDateString('pt-BR')

  return (
    <div className="last-dispatch">
      <p className="last-dispatch-headline">
        {dayAbbr} — {time}
      </p>
      <p className="card-value">
        ✅ {dispatch.success_count} &nbsp;
        ❌ {dispatch.fail_count}
      </p>
      <p className="card-subtitle">
        {dateStr}, {time}
      </p>
      <p className="card-subtitle">
        Tipo: {dispatch.dispatch_type} | Modo: {dispatch.mode}
      </p>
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
          <NextDispatchContent info={data.next_dispatch_info} />
        </Card>

        <Card className="dash-card--interactive">
          <h3 className="card-title">Último Disparo</h3>
          {data.last_dispatch ? (
            <LastDispatchContent dispatch={data.last_dispatch} />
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