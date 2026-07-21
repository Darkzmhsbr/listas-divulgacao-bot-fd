/**
 * RichInput — editor rico WYSIWYG para textos com formatação Telegram-compatible.
 *
 * ADAPTADO do projeto Zenyx VIPs. Diferenças em relação ao original:
 *
 *   - Removido: PremiumEmojiPicker e premiumEmojiService (não existem
 *     no projeto Listas de Divulgação). Consequentemente, o Smart Emoji
 *     Suggester (que sugeria emojis premium ao digitar um emoji nativo)
 *     também foi removido.
 *   - Removido: catalog / textToHtml de emojis premium.
 *   - Mantido: TODA a toolbar (Bold, Italic, Underline, Strikethrough,
 *     Spoiler, Code, Quote, Link, Remove format).
 *   - Mantido: handleQuoteFormat (fix da citação contínua).
 *   - Mantido: handlePaste inteligente (smart paste da plataforma).
 *   - Mantido: saveSelection, preventFocusSteal, textToHtml/htmlToText
 *     preservando compatibilidade com formatos serializados usados
 *     em qualquer outro RichInput da plataforma.
 *
 * DEPENDÊNCIAS NPM:
 *   npm install react-contenteditable lucide-react
 */

import React, { useRef, useState, useEffect, useCallback } from 'react'
import ContentEditable from 'react-contenteditable'
import {
  Bold, Italic, Underline, Strikethrough,
  Code, Quote, Link as LinkIcon, EyeOff, Eraser,
} from 'lucide-react'
import './RichInput.css'

export function RichInput({ label, value, onChange, placeholder, rows = 4 }) {
  const editorRef = useRef(null)
  const savedRangeRef = useRef(null)
  const isFocusedRef = useRef(false)
  const [htmlContent, setHtmlContent] = useState('')

  // Converte texto puro (com tags HTML do Telegram como texto literal)
  // em HTML renderizável no editor WYSIWYG. Ex: "<b>oi</b>" digitado
  // pelo usuário vira <b>oi</b> visualmente formatado.
  const textToHtml = useCallback((text) => {
    if (!text) return ''
    let parsed = String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br>')

    // Restaura tags para visualização WYSIWYG (mesmo conjunto suportado
    // pela Bot API do Telegram no parse_mode HTML).
    const tags = ['b', 'i', 'u', 's', 'pre', 'code', 'blockquote']
    tags.forEach((tag) => {
      parsed = parsed
        .replace(new RegExp(`&lt;${tag}&gt;`, 'gi'), `<${tag}>`)
        .replace(new RegExp(`&lt;/${tag}&gt;`, 'gi'), `</${tag}>`)
    })

    // Links: <a href="...">
    parsed = parsed.replace(/&lt;a href=(?:&quot;|")(.*?)(?:&quot;|")&gt;/gi, '<a href="$1">')
    parsed = parsed.replace(/&lt;\/a&gt;/gi, '</a>')

    // Spoiler (Telegram): dois formatos aceitos.
    parsed = parsed.replace(/&lt;span class=(?:&quot;|")tg-spoiler(?:&quot;|")&gt;/gi, '<span class="tg-spoiler">')
    parsed = parsed.replace(/&lt;tg-spoiler&gt;/gi, '<span class="tg-spoiler">')
    parsed = parsed.replace(/&lt;\/span&gt;/gi, '</span>')
    parsed = parsed.replace(/&lt;\/tg-spoiler&gt;/gi, '</span>')

    return parsed
  }, [])

  // Inverso: converte o HTML editado de volta em texto puro com as tags
  // Telegram-compatible. Remove qualquer estilo/atributo extra que o
  // contenteditable tenha injetado (style="", class="", etc).
  const htmlToText = (htmlStr) => {
    const temp = document.createElement('div')
    temp.innerHTML = htmlStr

    // Remove spans que NÃO sejam spoiler (contenteditable adiciona muitos)
    const spans = Array.from(temp.querySelectorAll('span'))
    spans.forEach((span) => {
      if (span.className !== 'tg-spoiler') {
        const parent = span.parentNode
        while (span.firstChild) parent.insertBefore(span.firstChild, span)
        parent.removeChild(span)
      }
    })

    // Remove <font> (Word/Google Docs adicionam)
    const fonts = Array.from(temp.querySelectorAll('font'))
    fonts.forEach((font) => {
      const parent = font.parentNode
      while (font.firstChild) parent.insertBefore(font.firstChild, font)
      parent.removeChild(font)
    })

    // Normaliza tags equivalentes: <strong>→<b>, <em>→<i>, etc.
    const allEls = Array.from(temp.querySelectorAll('*'))
    allEls.forEach((el) => {
      el.removeAttribute('style')
      if (el.tagName.toLowerCase() !== 'span' || el.className !== 'tg-spoiler') {
        if (el.tagName.toLowerCase() !== 'a') el.removeAttribute('class')
      }

      const tag = el.tagName.toLowerCase()
      if (tag === 'strong') {
        const b = document.createElement('b')
        b.innerHTML = el.innerHTML
        el.replaceWith(b)
      } else if (tag === 'em') {
        const i = document.createElement('i')
        i.innerHTML = el.innerHTML
        el.replaceWith(i)
      } else if (tag === 'strike' || tag === 'del') {
        const s = document.createElement('s')
        s.innerHTML = el.innerHTML
        el.replaceWith(s)
      } else if (tag === 'ins') {
        const u = document.createElement('u')
        u.innerHTML = el.innerHTML
        el.replaceWith(u)
      }
    })

    // Converte quebras estruturais em \n
    let txt = temp.innerHTML
    txt = txt.replace(/<div><br><\/div>/gi, '\n')
             .replace(/<div>/gi, '\n')
             .replace(/<\/div>/gi, '')
             .replace(/<br\s*\/?>/gi, '\n')
             .replace(/<p>/gi, '\n')
             .replace(/<\/p>/gi, '')

    // Decodifica entidades HTML (&amp;, &lt;, etc) usando um textarea
    // como truque simples e seguro.
    const unescape = document.createElement('textarea')
    unescape.innerHTML = txt
    return unescape.value.replace(/\u200B/g, '')
  }

  // Só re-renderiza a partir do prop `value` quando o editor NÃO tem
  // foco — senão o cursor pula sempre que o pai atualiza o state.
  useEffect(() => {
    if (!isFocusedRef.current) {
      setHtmlContent(textToHtml(value || ''))
    }
  }, [value, textToHtml])

  const handleChange = (evt) => {
    const newHtml = evt.target.value
    setHtmlContent(newHtml)
    onChange(htmlToText(newHtml))
  }

  const saveSelection = () => {
    const sel = window.getSelection()
    if (sel.rangeCount > 0 && editorRef.current) {
      const range = sel.getRangeAt(0)
      if (editorRef.current.getEl().contains(range.commonAncestorContainer)) {
        savedRangeRef.current = range.cloneRange()
      }
    }
  }

  // Fix da citação contínua — extraído idêntico ao Zenyx.
  const handleQuoteFormat = () => {
    if (!editorRef.current) return
    const el = editorRef.current.getEl()
    el.focus()

    const sel = window.getSelection()
    if (savedRangeRef.current) {
      sel.removeAllRanges()
      sel.addRange(savedRangeRef.current)
    }

    if (!sel.rangeCount || sel.isCollapsed) return

    const range = sel.getRangeAt(0)
    const fragment = range.cloneContents()
    const tempDiv = document.createElement('div')
    tempDiv.appendChild(fragment)

    let cleanHtml = tempDiv.innerHTML
    cleanHtml = cleanHtml.replace(/<div[^>]*>/gi, '<br>').replace(/<\/div>/gi, '')
    cleanHtml = cleanHtml.replace(/<p[^>]*>/gi, '<br>').replace(/<\/p>/gi, '')
    cleanHtml = cleanHtml.replace(/^(<br\s*\/?>)+/i, '')

    document.execCommand('insertHTML', false, `<blockquote>${cleanHtml}</blockquote><br>`)

    saveSelection()
    const newHtml = el.innerHTML
    setHtmlContent(newHtml)
    onChange(htmlToText(newHtml))
  }

  const handleFormat = (command, tagStart = null, tagEnd = null) => {
    if (!editorRef.current) return
    const el = editorRef.current.getEl()
    el.focus()

    const sel = window.getSelection()
    if (savedRangeRef.current) {
      sel.removeAllRanges()
      sel.addRange(savedRangeRef.current)
    }

    if (command) {
      document.execCommand(command, false, null)
    } else if (tagStart && tagEnd) {
      if (!sel.rangeCount || sel.isCollapsed) return
      const text = sel.toString()
      document.execCommand('insertHTML', false, tagStart + text + tagEnd)
    }

    saveSelection()
    const newHtml = el.innerHTML
    setHtmlContent(newHtml)
    onChange(htmlToText(newHtml))
  }

  const addLink = () => {
    const url = prompt('Digite a URL do link:', 'https://')
    if (url) {
      handleFormat(null, `<a href="${url}">`, '</a>')
    }
  }

  const preventFocusSteal = (e) => e.preventDefault()

  // Smart paste: preserva formatação quando o conteúdo vem de outro
  // RichInput da plataforma, senão descarta e cola só o texto puro
  // (evita bagunça vinda de Word/Google Docs).
  const handlePaste = (e) => {
    e.preventDefault()

    const htmlData = e.clipboardData.getData('text/html')
    const textData = e.clipboardData.getData('text/plain')

    const isPlatformContent =
      htmlData &&
      /(<b>|<i>|<u>|<s>|<pre>|<code>|<blockquote>|<a href)/i.test(htmlData)

    if (isPlatformContent) {
      const temp = document.createElement('div')
      temp.innerHTML = htmlData

      temp.querySelectorAll('*').forEach((el) => {
        const tag = el.tagName.toLowerCase()
        const allowed = ['b', 'i', 'u', 's', 'pre', 'code', 'blockquote', 'a', 'br', 'span']
        if (!allowed.includes(tag)) {
          const parent = el.parentNode
          if (parent) {
            while (el.firstChild) parent.insertBefore(el.firstChild, el)
            parent.removeChild(el)
          }
          return
        }
        const keepAttrs = {
          a: ['href'],
          span: ['class'],
        }
        Array.from(el.attributes).forEach((attr) => {
          const allowed_attrs = keepAttrs[tag] || []
          if (!allowed_attrs.includes(attr.name)) el.removeAttribute(attr.name)
        })
      })

      document.execCommand('insertHTML', false, temp.innerHTML)
    } else {
      document.execCommand('insertText', false, textData)
    }
  }

  const handleKeyUp = () => {
    saveSelection()
  }

  return (
    <div className="rich-input-container">
      {label && <label className="rich-label">{label}</label>}

      <div className="rich-toolbar">
        <button type="button" className="rich-btn" onMouseDown={preventFocusSteal} onTouchStart={saveSelection} onClick={() => handleFormat('bold')} title="Negrito"><Bold size={16} /></button>
        <button type="button" className="rich-btn" onMouseDown={preventFocusSteal} onTouchStart={saveSelection} onClick={() => handleFormat('italic')} title="Itálico"><Italic size={16} /></button>
        <button type="button" className="rich-btn" onMouseDown={preventFocusSteal} onTouchStart={saveSelection} onClick={() => handleFormat('underline')} title="Sublinhado"><Underline size={16} /></button>
        <button type="button" className="rich-btn" onMouseDown={preventFocusSteal} onTouchStart={saveSelection} onClick={() => handleFormat('strikeThrough')} title="Tachado"><Strikethrough size={16} /></button>
        <div className="rich-separator"></div>
        <button type="button" className="rich-btn" onMouseDown={preventFocusSteal} onTouchStart={saveSelection} onClick={() => handleFormat(null, '<span class="tg-spoiler">', '</span>')} title="Spoiler (Oculto)"><EyeOff size={16} /></button>
        <button type="button" className="rich-btn" onMouseDown={preventFocusSteal} onTouchStart={saveSelection} onClick={() => handleFormat(null, '<pre>', '</pre>')} title="Bloco de Código"><Code size={16} /></button>
        <button type="button" className="rich-btn" onMouseDown={preventFocusSteal} onTouchStart={saveSelection} onClick={handleQuoteFormat} title="Citação"><Quote size={16} /></button>
        <button type="button" className="rich-btn" onMouseDown={preventFocusSteal} onTouchStart={saveSelection} onClick={() => handleFormat('removeFormat')} title="Limpar Formatação" style={{ marginLeft: 'auto', color: '#ef4444' }}><Eraser size={16} /></button>
        <div className="rich-separator"></div>
        <button type="button" className="rich-btn" onMouseDown={preventFocusSteal} onTouchStart={saveSelection} onClick={addLink} title="Link"><LinkIcon size={16} /></button>
      </div>

      <div className="rich-textarea-wrapper" style={{ backgroundColor: 'var(--bg-input, #111)', border: '1px solid var(--border, #333)', borderRadius: '0 0 8px 8px', position: 'relative' }}>
        <ContentEditable
          ref={editorRef}
          html={htmlContent}
          disabled={false}
          onChange={handleChange}
          onFocus={() => { isFocusedRef.current = true }}
          onBlur={() => { isFocusedRef.current = false; saveSelection() }}
          onMouseUp={saveSelection}
          onKeyUp={handleKeyUp}
          onPaste={handlePaste}
          tagName="div"
          className="rich-textarea visual-editor"
          style={{ minHeight: `${rows * 24}px`, maxHeight: '400px', overflowY: 'auto', padding: '12px', color: 'var(--text-primary, #fff)', fontSize: '0.95rem', whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontFamily: 'inherit', outline: 'none' }}
          data-placeholder={placeholder}
        />
        {!htmlContent && placeholder && (
          <div style={{ position: 'absolute', top: '12px', left: '12px', color: '#666', pointerEvents: 'none', fontSize: '0.95rem' }}>
            {placeholder}
          </div>
        )}
      </div>

      <div className="rich-helper">
        * Selecione o texto e clique no ícone para formatar. Compatível com HTML do Telegram.
      </div>
    </div>
  )
}