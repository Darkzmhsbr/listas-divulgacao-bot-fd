/**
 * Mini App — Instruções Elite PRIME
 *
 * Página pública renderizada dentro do WebView do Telegram, aberta
 * pelo botão inline do comando /instrucoes do bot central. Também
 * funciona standalone no navegador comum.
 *
 * Design:
 *   - Mobile-first (o Telegram sempre abre em viewport estreita).
 *   - Dark theme fixo — o Telegram força temas, mas nosso layout
 *     ignora isso e mantém identidade visual própria.
 *   - Sem dependência de auth, sem Layout do painel.
 *   - Integra com window.Telegram.WebApp quando disponível (ready(),
 *     expand()) — se não existir, roda como página normal.
 */

import { useEffect } from 'react'
import './MiniAppInstrucoes.css'

export default function MiniAppInstrucoes() {
  useEffect(() => {
    // Integração leve com o SDK do Telegram WebApp — se estivermos
    // dentro do Telegram, avisamos que a página está pronta e
    // expandimos pra ocupar toda a viewport disponível.
    // Se não estivermos, esses métodos simplesmente não existem e
    // a página funciona como uma landing normal.
    try {
      const tg = window?.Telegram?.WebApp
      if (tg) {
        tg.ready()
        tg.expand()
        // Ajusta a cor do header do Telegram pra combinar com o layout
        if (tg.setHeaderColor) tg.setHeaderColor('#0a0a15')
        if (tg.setBackgroundColor) tg.setBackgroundColor('#0a0a15')
      }
    } catch (e) {
      // Silencioso — Telegram WebApp não disponível
    }
  }, [])

  return (
    <div className="miniapp-root">
      {/* Ambient glow no fundo */}
      <div className="miniapp-ambient" aria-hidden="true">
        <div className="miniapp-glow miniapp-glow--1" />
        <div className="miniapp-glow miniapp-glow--2" />
      </div>

      <div className="miniapp-content">
        {/* ===== HERO ===== */}
        <header className="miniapp-hero">
          <div className="miniapp-badge">
            <span className="miniapp-badge-dot" />
            REDE ATIVA
          </div>
          <h1 className="miniapp-title">
            🚀 ELITE <span className="miniapp-title-accent">PRIME</span>
          </h1>
          <p className="miniapp-tagline">Estamos de volta.</p>
        </header>

        {/* ===== INTRO ===== */}
        <section className="miniapp-section">
          <p className="miniapp-lead">
            Para quem já fez parte da nossa rede, dispense apresentações.
          </p>
          <p className="miniapp-paragraph">
            Mas, se esta é a sua primeira vez conhecendo o <strong>Elite PRIME</strong>,
            preste atenção.
          </p>
          <p className="miniapp-paragraph">
            O Elite PRIME nasceu com um único objetivo: criar uma rede de
            colaboração inteligente entre donos de canais e grupos do
            Telegram, utilizando um sistema exclusivo de{' '}
            <strong>crescimento orgânico</strong>.
          </p>
          <p className="miniapp-paragraph">
            Esqueça o modelo tradicional utilizado por bots de listas.
            Nossa metodologia foi desenvolvida para proporcionar uma
            divulgação muito mais organizada, eficiente e natural.
          </p>
        </section>

        {/* ===== RESULTADOS ===== */}
        <section className="miniapp-section">
          <h2 className="miniapp-h2">
            <span className="miniapp-h2-icon">📈</span>
            Resultados
          </h2>
          <div className="miniapp-stat-card">
            <div className="miniapp-stat-value">2,5M+</div>
            <div className="miniapp-stat-label">
              alcance total em 2024
            </div>
          </div>
          <p className="miniapp-paragraph">
            Em 2024, a rede Elite PRIME ultrapassou a marca de{' '}
            <strong>2,5 milhões de alcance</strong>, considerando todos os
            canais e grupos participantes do projeto.
          </p>
          <p className="miniapp-paragraph">
            Esse resultado foi conquistado graças à força da colaboração
            entre os próprios membros da rede.
          </p>
        </section>

        {/* ===== COMO FUNCIONA ===== */}
        <section className="miniapp-section">
          <h2 className="miniapp-h2">
            <span className="miniapp-h2-icon">🔩</span>
            Como funciona
          </h2>
          <p className="miniapp-paragraph">O processo é extremamente simples.</p>

          <ol className="miniapp-steps">
            <li className="miniapp-step">
              <div className="miniapp-step-num">1</div>
              <div className="miniapp-step-body">
                Entre em contato com a administração do projeto.{' '}
                <a
                  className="miniapp-mention"
                  href="https://t.me/SuporteFLIXz"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  @SuporteFLIXz
                </a>
              </div>
            </li>
            <li className="miniapp-step">
              <div className="miniapp-step-num">2</div>
              <div className="miniapp-step-body">
                Adicione o Bot Oficial{' '}
                <a
                  className="miniapp-mention"
                  href="https://t.me/AcessoXbrsbot"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  @AcessoXbrsbot
                </a>{' '}
                como administrador do canal ou grupo que participará da
                rede, concedendo todas as permissões necessárias.
              </div>
            </li>
            <li className="miniapp-step">
              <div className="miniapp-step-num">3</div>
              <div className="miniapp-step-body">
                Você poderá cadastrar até <strong>5 canais ou grupos</strong>{' '}
                por participante.
              </div>
            </li>
            <li className="miniapp-step">
              <div className="miniapp-step-num">4</div>
              <div className="miniapp-step-body">
                Os canais e grupos devem estar <strong>abertos (públicos)</strong>{' '}
                para que sejam adicionados à pasta oficial utilizada pelo
                sistema de divulgação cruzada.
              </div>
            </li>
          </ol>

          <div className="miniapp-callout">
            <div className="miniapp-callout-icon">✨</div>
            <div className="miniapp-callout-body">
              <strong>Pronto.</strong>
              <p>
                A partir desse momento, você não precisa realizar mais
                nenhuma ação. Toda a operação acontece de forma{' '}
                <strong>100% automática</strong>.
              </p>
            </div>
          </div>
        </section>

        {/* ===== AUTOMAÇÃO ===== */}
        <section className="miniapp-section">
          <h2 className="miniapp-h2">
            <span className="miniapp-h2-icon">🤖</span>
            Automação Inteligente
          </h2>
          <p className="miniapp-paragraph">
            Nos intervalos programados, o Bot Oficial realiza a divulgação
            cruzada entre todos os participantes da rede.
          </p>
          <p className="miniapp-paragraph">
            Para manter a organização do seu canal, o sistema:
          </p>
          <ul className="miniapp-feature-list">
            <li>
              <span className="miniapp-feature-icon">📤</span>
              <span>Encaminha as postagens automaticamente.</span>
            </li>
            <li>
              <span className="miniapp-feature-icon">✨</span>
              <span>Mantém o layout limpo, sem poluição visual.</span>
            </li>
            <li>
              <span className="miniapp-feature-icon">📌</span>
              <span>
                Destaca as publicações durante o período de maior alcance.
              </span>
            </li>
            <li>
              <span className="miniapp-feature-icon">🗑️</span>
              <span>
                Remove automaticamente as postagens após o tempo programado.
              </span>
            </li>
          </ul>
          <p className="miniapp-paragraph miniapp-emphasis">
            Tudo isso acontece sem necessidade de intervenção manual.
          </p>
        </section>

        {/* ===== EXEMPLO PRÁTICO ===== */}
        <section className="miniapp-section">
          <h2 className="miniapp-h2">
            <span className="miniapp-h2-icon">🔥</span>
            Exemplo prático
          </h2>
          <p className="miniapp-paragraph">
            Imagine os seguintes participantes:
          </p>

          <div className="miniapp-players">
            {[
              { n: '01', name: 'Player 01', size: 20000, color: 'purple' },
              { n: '02', name: 'Player 02', size: 15000, color: 'pink' },
              { n: '03', name: 'Player 03', size: 12000, color: 'blue' },
              { n: '04', name: 'Player 04', size: 10000, color: 'green' },
              { n: '05', name: 'Player 05', size: 5000, color: 'orange' },
            ].map((p, i) => (
              <div
                key={p.n}
                className={`miniapp-player miniapp-player--${p.color}`}
                style={{ animationDelay: `${i * 90}ms` }}
              >
                <div className="miniapp-player-tag">#{p.n}</div>
                <div className="miniapp-player-info">
                  <div className="miniapp-player-name">{p.name}</div>
                  <div className="miniapp-player-size">
                    Canal com{' '}
                    <strong>{p.size.toLocaleString('pt-BR')}</strong> membros
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p className="miniapp-paragraph">
            Quando todos participam da mesma rede, acontece um{' '}
            <strong>efeito de crescimento coletivo</strong>.
          </p>

          <div className="miniapp-cascade">
            <div className="miniapp-cascade-row">
              O canal de <strong>20 mil</strong> membros impulsiona o de{' '}
              <strong>15 mil</strong>.
            </div>
            <div className="miniapp-cascade-arrow">↓</div>
            <div className="miniapp-cascade-row">
              O de <strong>15 mil</strong> impulsiona o de{' '}
              <strong>12 mil</strong>.
            </div>
            <div className="miniapp-cascade-arrow">↓</div>
            <div className="miniapp-cascade-row">
              O de <strong>12 mil</strong> impulsiona o de{' '}
              <strong>10 mil</strong>.
            </div>
            <div className="miniapp-cascade-arrow">↓</div>
            <div className="miniapp-cascade-row miniapp-cascade-row--last">
              E assim sucessivamente.
            </div>
          </div>

          <p className="miniapp-paragraph">
            No final, todos recebem exposição dentro da audiência dos
            demais participantes, gerando um{' '}
            <strong>ciclo contínuo de crescimento orgânico</strong>.
          </p>
        </section>

        {/* ===== FECHAMENTO ===== */}
        <section className="miniapp-closing">
          <p className="miniapp-closing-text">
            Essa é a essência do <strong>Elite PRIME</strong>:
          </p>
          <p className="miniapp-closing-highlight">
            uma rede onde todos colaboram e todos crescem juntos.
          </p>
          <a
            className="miniapp-cta"
            href="https://t.me/SuporteFLIXz"
            target="_blank"
            rel="noopener noreferrer"
          >
            Falar com o admin →
          </a>
        </section>

        <footer className="miniapp-footer">
          <p>Elite PRIME · Rede colaborativa de crescimento</p>
        </footer>
      </div>
    </div>
  )
}