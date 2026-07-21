import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, ProtectedRoute } from './auth/AuthContext'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import BotConfig from './pages/BotConfig'
import SourceChannel from './pages/SourceChannel'
import Channels from './pages/Channels'
import DispatchConfig from './pages/DispatchConfig'
import DispatchHistory from './pages/DispatchHistory'
import Metrics from './pages/Metrics'
import MiniAppInstrucoes from './pages/MiniAppInstrucoes'
import './App.css'

const TITLES = {
  '/dashboard': 'Dashboard',
  '/bot': 'Bot Central',
  '/source-channel': 'Canal Central',
  '/channels': 'Canais e Grupos',
  '/dispatch': 'Configuração de Disparo',
  '/dispatch/history': 'Histórico de Disparos',
  '/metrics': 'Métricas',
}

function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const path = window.location.pathname
  const title = TITLES[path] || 'Painel'

  return (
    <div className="layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <TopBar title={title} onMenuClick={() => setSidebarOpen(true)} />
      <main className="layout-content">
        {children}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          {/*
            Rota PÚBLICA do Mini App do Telegram — abre via WebApp button
            enviado pelo bot central. NÃO tem ProtectedRoute nem Layout
            do painel: a página tem UI própria, mobile-first, pensada
            para renderizar dentro do WebView do Telegram.
          */}
          <Route path="/mini-app/instrucoes" element={<MiniAppInstrucoes />} />
          <Route path="/dashboard" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
          <Route path="/bot" element={<ProtectedRoute><Layout><BotConfig /></Layout></ProtectedRoute>} />
          <Route path="/source-channel" element={<ProtectedRoute><Layout><SourceChannel /></Layout></ProtectedRoute>} />
          <Route path="/channels" element={<ProtectedRoute><Layout><Channels /></Layout></ProtectedRoute>} />
          <Route path="/dispatch" element={<ProtectedRoute><Layout><DispatchConfig /></Layout></ProtectedRoute>} />
          <Route path="/dispatch/history" element={<ProtectedRoute><Layout><DispatchHistory /></Layout></ProtectedRoute>} />
          <Route path="/metrics" element={<ProtectedRoute><Layout><Metrics /></Layout></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}