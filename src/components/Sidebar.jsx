import { NavLink } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import {
  MdDashboard, MdSmartToy, MdCellTower, MdForum,
  MdRocketLaunch, MdHistory, MdBarChart, MdLogout
} from 'react-icons/md'
import './Sidebar.css'

export default function Sidebar({ isOpen, onClose }) {
  const { logout } = useAuth()

  const links = [
    { to: '/dashboard', icon: <MdDashboard />, label: 'Dashboard' },
    { to: '/bot', icon: <MdSmartToy />, label: 'Bot Central' },
    { to: '/source-channel', icon: <MdCellTower />, label: 'Canal Central' },
    { to: '/channels', icon: <MdForum />, label: 'Canais e Grupos' },
    { to: '/dispatch', icon: <MdRocketLaunch />, label: 'Disparos' },
    { to: '/dispatch/history', icon: <MdHistory />, label: 'Histórico' },
    { to: '/metrics', icon: <MdBarChart />, label: 'Métricas' },
  ]

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <span className="sidebar-logo">📢</span>
          <h2 className="sidebar-title">Listas v2</h2>
        </div>

        <nav className="sidebar-nav">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <span className="sidebar-link-icon">{link.icon}</span>
              <span className="sidebar-link-label">{link.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="sidebar-link sidebar-logout" onClick={logout}>
            <span className="sidebar-link-icon"><MdLogout /></span>
            <span className="sidebar-link-label">Sair</span>
          </button>
        </div>
      </aside>
    </>
  )
}
