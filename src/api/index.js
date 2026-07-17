import axios from 'axios'

// CORREÇÃO: se VITE_API_URL vier com "/" no final (ex: ".../api/"),
// a concatenação com as rotas (ex: "/auth/login") gerava barra dupla
// (".../api//auth/login"), e o FastAPI retornava 404 porque a rota
// registrada é "/api/auth/login" (sem barra dupla). Aqui removemos
// qualquer barra final da URL antes de usar como baseURL, garantindo
// que o resultado final nunca tenha "//" no meio do caminho.
const RAW_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
const API_URL = RAW_API_URL.replace(/\/+$/, '')

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Interceptor: adiciona token JWT em todas as requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Interceptor: redireciona para login se 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api