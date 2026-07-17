import './UI.css'

export function Card({ children, className = '' }) {
  return <div className={`ui-card ${className}`}>{children}</div>
}

export function StatusBadge({ status }) {
  const map = {
    active: { label: 'Ativo', cls: 'success' },
    inactive: { label: 'Inativo', cls: 'muted' },
    error: { label: 'Erro', cls: 'danger' },
    online: { label: 'Online', cls: 'success' },
    offline: { label: 'Offline', cls: 'danger' },
  }
  const info = map[status] || { label: status, cls: 'muted' }
  return <span className={`status-badge ${info.cls}`}>{info.label}</span>
}

export function Button({ children, variant = 'primary', size = 'md', disabled, loading, onClick, type = 'button', className = '' }) {
  return (
    <button
      type={type}
      className={`ui-btn ${variant} ${size} ${className}`}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading ? 'Aguarde...' : children}
    </button>
  )
}

export function Input({ label, error, ...props }) {
  return (
    <div className="ui-field">
      {label && <label className="ui-label">{label}</label>}
      <input className={`ui-input ${error ? 'has-error' : ''}`} {...props} />
      {error && <span className="ui-error">{error}</span>}
    </div>
  )
}

export function Select({ label, options, error, ...props }) {
  return (
    <div className="ui-field">
      {label && <label className="ui-label">{label}</label>}
      <select className={`ui-input ${error ? 'has-error' : ''}`} {...props}>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && <span className="ui-error">{error}</span>}
    </div>
  )
}

export function Toggle({ label, checked, onChange }) {
  return (
    <label className="ui-toggle">
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span className="ui-toggle-slider" />
      <span className="ui-toggle-label">{label}</span>
    </label>
  )
}

export function EmptyState({ icon, title, description }) {
  return (
    <div className="empty-state">
      {icon && <span className="empty-state-icon">{icon}</span>}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
    </div>
  )
}

export function Toast({ message, type = 'success', onClose }) {
  return (
    <div className={`ui-toast ${type}`} onClick={onClose}>
      {message}
    </div>
  )
}
