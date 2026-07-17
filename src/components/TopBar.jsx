import { MdMenu } from 'react-icons/md'
import './TopBar.css'

export default function TopBar({ title, onMenuClick }) {
  return (
    <header className="topbar">
      <button className="topbar-menu" onClick={onMenuClick}>
        <MdMenu />
      </button>
      <h1 className="topbar-title">{title}</h1>
    </header>
  )
}
