import { useState, useEffect } from 'react'
import api from '../api'
import { Card, Button, Input, StatusBadge, Toast, Toggle, EmptyState } from '../components/UI'
import { useToast } from '../hooks/useToast'
import { RichInput } from '../components/RichInput'
import './FormPage.css'
import './BotCommands.css'

// =====================================================
//  SEÇÃO: COMANDOS DINÂMICOS DO BOT
// =====================================================
//
// Card com CRUD dos /comandos configuráveis pelo painel. Cada comando
// pode ter um botão inline que abre um Mini App (WebApp) do Telegram.
// Comandos com is_default=true (os 3 padrão) NÃO podem ser deletados,
// mas o texto e o botão podem ser editados normalmente.
//
// Após qualquer alteração, o painel chama POST /bot/commands/reload
// para que o bot registre os handlers atualizados sem redeploy.

function CommandCard({ command, onSave, onDelete, showToast }) {
  const [draft, setDraft] = useState(command)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [expanded, setExpanded] = useState(command.__isNew || false)

  // Detecta se houve alterações comparando o draft com o comando salvo
  const isDirty =
    draft.command !== command.command ||
    draft.description !== command.description ||
    draft.response_text !== command.response_text ||
    draft.has_webapp_button !== command.has_webapp_button ||
    draft.button_text !== command.button_text ||
    draft.webapp_url !== command.webapp_url ||
    draft.is_active !== command.is_active

  const handleSave = async () => {
    setSaving(true)
    try {
      await onSave(draft)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (command.is_default) {
      showToast('Comandos padrão não podem ser deletados', 'error')
      return
    }
    if (!confirm(`Deletar o comando /${command.command}?`)) return
    setDeleting(true)
    try {
      await onDelete(command.id)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className={`bot-cmd-card ${draft.is_active ? '' : 'is-inactive'}`}>
      <div className="bot-cmd-header" onClick={() => setExpanded((v) => !v)}>
        <div className="bot-cmd-title">
          <span className="bot-cmd-name">/{command.command || 'novo_comando'}</span>
          {command.is_default && <span className="bot-cmd-badge default">padrão</span>}
          {command.has_webapp_button && <span className="bot-cmd-badge webapp">🌐 Mini App</span>}
          {!draft.is_active && <span className="bot-cmd-badge inactive">inativo</span>}
        </div>
        <span className="bot-cmd-toggle-arrow">{expanded ? '▲' : '▼'}</span>
      </div>

      {command.description && !expanded && (
        <p className="bot-cmd-desc-preview">{command.description}</p>
      )}

      {expanded && (
        <div className="bot-cmd-body">
          <div className="bot-cmd-row">
            <Input
              label="Nome do comando (sem a barra /)"
              value={draft.command || ''}
              onChange={(e) => setDraft({ ...draft, command: e.target.value })}
              placeholder="ex: como_funciona"
              disabled={command.is_default}
            />
            <Input
              label="Descrição (só para o painel)"
              value={draft.description || ''}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              placeholder="ex: Explicação de como o projeto funciona"
            />
          </div>

          <RichInput
            label="Texto da resposta"
            value={draft.response_text || ''}
            onChange={(val) => setDraft({ ...draft, response_text: val })}
            placeholder="Digite o texto que o bot vai responder..."
            rows={6}
          />

          <div className="bot-cmd-toggles">
            <Toggle
              label="Comando ativo"
              checked={draft.is_active}
              onChange={(e) => setDraft({ ...draft, is_active: e.target.checked })}
            />
            <Toggle
              label="Adicionar botão que abre Mini App"
              checked={draft.has_webapp_button}
              onChange={(e) => setDraft({ ...draft, has_webapp_button: e.target.checked })}
            />
          </div>

          {draft.has_webapp_button && (
            <div className="bot-cmd-row">
              <Input
                label="Texto do botão"
                value={draft.button_text || ''}
                onChange={(e) => setDraft({ ...draft, button_text: e.target.value })}
                placeholder="ex: 📖 Ver instruções completas"
              />
              <Input
                label="URL do Mini App (HTTPS obrigatório)"
                value={draft.webapp_url || ''}
                onChange={(e) => setDraft({ ...draft, webapp_url: e.target.value })}
                placeholder="https://seudominio.com/mini-app/..."
              />
            </div>
          )}

          <div className="bot-cmd-actions">
            <Button onClick={handleSave} loading={saving} disabled={!isDirty && !command.__isNew}>
              {command.__isNew ? 'Criar comando' : 'Salvar alterações'}
            </Button>
            {!command.__isNew && !command.is_default && (
              <Button variant="danger" onClick={handleDelete} loading={deleting}>
                Deletar
              </Button>
            )}
            {command.is_default && (
              <span className="bot-cmd-hint">
                Comandos padrão não podem ser deletados — apenas desativados.
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function CommandsSection({ showToast }) {
  const [commands, setCommands] = useState([])
  const [loading, setLoading] = useState(true)
  const [reloading, setReloading] = useState(false)

  const fetchCommands = async () => {
    try {
      const res = await api.get('/bot/commands')
      setCommands(res.data)
    } catch (err) {
      showToast('Erro ao carregar comandos', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCommands()
  }, [])

  const triggerReload = async () => {
    try {
      const res = await api.post('/bot/commands/reload')
      if (res.data.success) {
        showToast(`Bot recarregado (${res.data.total_loaded} comandos ativos)`)
      } else {
        showToast(res.data.message || 'Falha ao recarregar bot', 'error')
      }
    } catch {
      showToast('Erro ao recarregar bot', 'error')
    }
  }

  const handleSaveCommand = async (draft) => {
    try {
      if (draft.__isNew) {
        // POST — cria novo comando
        const payload = { ...draft }
        delete payload.__isNew
        delete payload.id
        const res = await api.post('/bot/commands', payload)
        setCommands((prev) =>
          prev.filter((c) => c.id !== draft.id).concat([res.data])
        )
        showToast('Comando criado')
      } else {
        // PUT — atualiza existente
        const res = await api.put(`/bot/commands/${draft.id}`, draft)
        setCommands((prev) => prev.map((c) => (c.id === draft.id ? res.data : c)))
        showToast('Comando atualizado')
      }
      // Após qualquer criação/edição bem-sucedida, aplica no bot vivo
      await triggerReload()
    } catch (err) {
      const detail = err?.response?.data?.detail || 'Erro ao salvar comando'
      showToast(detail, 'error')
    }
  }

  const handleDeleteCommand = async (id) => {
    try {
      await api.delete(`/bot/commands/${id}`)
      setCommands((prev) => prev.filter((c) => c.id !== id))
      showToast('Comando removido')
      await triggerReload()
    } catch (err) {
      const detail = err?.response?.data?.detail || 'Erro ao deletar'
      showToast(detail, 'error')
    }
  }

  const handleAddNew = () => {
    // Cria um card em modo "novo" com id temporário negativo pra não
    // colidir com IDs reais (todos positivos vindos do banco).
    const tempId = -Date.now()
    setCommands((prev) => [
      ...prev,
      {
        id: tempId,
        command: '',
        description: '',
        response_text: '',
        has_webapp_button: false,
        button_text: '',
        webapp_url: '',
        is_active: true,
        is_default: false,
        sort_order: (prev.length + 1) * 10,
        __isNew: true,
      },
    ])
  }

  const handleForceReload = async () => {
    setReloading(true)
    try {
      await triggerReload()
    } finally {
      setReloading(false)
    }
  }

  return (
    <Card>
      <div className="bot-cmd-section-header">
        <div>
          <h3 className="card-title">Comandos do Bot</h3>
          <p className="card-description">
            Comandos que o bot central responde no Telegram. Você pode
            editar o texto, ativar/desativar, e opcionalmente adicionar
            um botão que abre um Mini App.
          </p>
        </div>
        <div className="bot-cmd-section-actions">
          <Button variant="secondary" onClick={handleForceReload} loading={reloading}>
            🔄 Recarregar no bot
          </Button>
          <Button onClick={handleAddNew}>+ Adicionar comando</Button>
        </div>
      </div>

      {loading ? (
        <p className="bot-cmd-loading">Carregando comandos...</p>
      ) : commands.length === 0 ? (
        <EmptyState
          icon="💬"
          title="Nenhum comando cadastrado"
          description="Clique em 'Adicionar comando' pra começar."
        />
      ) : (
        <div className="bot-cmd-list">
          {commands.map((cmd) => (
            <CommandCard
              key={cmd.id}
              command={cmd}
              onSave={handleSaveCommand}
              onDelete={handleDeleteCommand}
              showToast={showToast}
            />
          ))}
        </div>
      )}
    </Card>
  )
}


export default function BotConfig() {
  const [token, setToken] = useState('')
  const [config, setConfig] = useState(null)
  const [verifyResult, setVerifyResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const { toast, showToast, hideToast } = useToast()

  useEffect(() => {
    api.get('/bot').then((res) => setConfig(res.data)).catch(() => {})
  }, [])

  const handleSave = async () => {
    if (!token.trim()) return
    setSaving(true)
    try {
      const res = await api.put('/bot', { bot_token: token })
      setConfig(res.data)
      showToast('Token salvo com sucesso')
    } catch {
      showToast('Erro ao salvar token', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleVerify = async () => {
    setLoading(true)
    setVerifyResult(null)
    try {
      const res = await api.post('/bot/verify')
      setVerifyResult(res.data)
      if (res.data.success) {
        setConfig((prev) => ({ ...prev, bot_username: res.data.bot_username, is_active: true }))
        showToast(`Bot verificado: @${res.data.bot_username}`)
      } else {
        showToast(res.data.message, 'error')
      }
    } catch {
      showToast('Erro ao verificar bot', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="form-page">
      <Card>
        <h3 className="card-title">Status do Bot</h3>
        <div className="status-row">
          <StatusBadge status={config?.is_active ? 'online' : 'offline'} />
          {config?.bot_username && (
            <span className="status-detail">@{config.bot_username}</span>
          )}
        </div>
      </Card>

      <Card>
        <h3 className="card-title">Token do Bot</h3>
        <p className="card-description">
          Cole o token do seu bot obtido com o @BotFather no Telegram.
        </p>
        <div className="form-group">
          <Input
            label="Bot Token"
            type="password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="1234567890:AABBccDDee..."
          />
        </div>
        <div className="form-actions">
          <Button onClick={handleSave} loading={saving}>Salvar Token</Button>
          <Button variant="secondary" onClick={handleVerify} loading={loading}>Verificar</Button>
        </div>

        {verifyResult && (
          <div className={`verify-result ${verifyResult.success ? 'success' : 'error'}`}>
            {verifyResult.success
              ? `✅ Bot válido: @${verifyResult.bot_username}`
              : `❌ ${verifyResult.message}`
            }
          </div>
        )}
      </Card>

      {/* Comandos dinâmicos do bot central */}
      <CommandsSection showToast={showToast} />

      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  )
}