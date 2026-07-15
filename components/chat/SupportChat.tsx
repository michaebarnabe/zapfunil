'use client'

import { useState, useRef, useEffect } from 'react'
import { Headphones, X, Send, Loader2 } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { cn } from '@/lib/utils'

type Message = { id: string; role: 'user' | 'assistant'; content: string }

const WELCOME_MESSAGE: Message = {
  id: 'welcome',
  role: 'assistant',
  content: `Olá! 👋 Meu nome é **Mike** e sou especialista de suporte aqui da plataforma.\n\nEstou aqui para te ajudar com dúvidas sobre criação de links, configuração de domínios, relatórios e muito mais!\n\n**Como posso te ajudar hoje?**`,
}

export function SupportChat() {
  const [isOpen, setIsOpen] = useState(false)
  const [showBubble, setShowBubble] = useState(false)
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Mostra o balão após 3 segundos
  useEffect(() => {
    const t = setTimeout(() => setShowBubble(true), 3000)
    return () => clearTimeout(t)
  }, [])

  // Esconde o balão após 10 segundos
  useEffect(() => {
    if (!showBubble) return
    const t = setTimeout(() => setShowBubble(false), 10000)
    return () => clearTimeout(t)
  }, [showBubble])

  const handleOpen = () => {
    setIsOpen(true)
    setShowBubble(false)
    setTimeout(() => inputRef.current?.focus(), 300)
  }

  // Auto-scroll para a última mensagem
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const text = inputValue.trim()
    if (!text || isLoading) return

    // Adiciona mensagem do usuário
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
    }
    setMessages(prev => [...prev, userMsg])
    setInputValue('')
    setIsLoading(true)

    try {
      // Monta o histórico (sem a mensagem de boas-vindas)
      const history = [...messages, userMsg]
        .filter(m => m.id !== 'welcome')
        .map(m => ({ role: m.role, content: m.content }))

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      })

      const data = await res.json()

      if (!res.ok || data.error) {
        throw new Error(data.error || 'Erro desconhecido')
      }

      const assistantMsg: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.text || 'Não consegui processar sua mensagem. Tente novamente.',
      }
      setMessages(prev => [...prev, assistantMsg])
    } catch (err) {
      console.error('Chat error:', err)
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: 'Desculpe, tive um problema ao processar sua mensagem. Tente novamente em alguns instantes.',
        },
      ])
    } finally {
      setIsLoading(false)
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }

  return (
    <>
      {/* Balão "Posso te ajudar?" */}
      {showBubble && !isOpen && (
        <div
          className="fixed bottom-[5.5rem] right-6 z-50 cursor-pointer select-none"
          style={{ animation: 'fadeIn 0.3s ease-out forwards' }}
          onClick={handleOpen}
        >
          <div className="relative bg-white text-gray-800 text-sm font-medium px-4 py-2.5 rounded-2xl shadow-lg border border-gray-100 whitespace-nowrap">
            💬 Posso te ajudar?
            {/* Seta */}
            <span className="absolute -bottom-2 right-4 block w-0 h-0 border-l-[7px] border-l-transparent border-r-[7px] border-r-transparent border-t-[8px] border-t-white" />
          </div>
        </div>
      )}

      {/* Botão Flutuante */}
      <button
        onClick={handleOpen}
        className={cn(
          'fixed bottom-6 right-6 h-14 w-14 bg-brand-600 hover:bg-brand-700 text-white rounded-full flex items-center justify-center shadow-xl transition-all duration-300 hover:scale-110 z-50',
          isOpen ? 'scale-0 opacity-0 pointer-events-none' : 'scale-100 opacity-100'
        )}
        aria-label="Falar com suporte"
      >
        <Headphones className="h-6 w-6" />
      </button>

      {/* Janela do Chat */}
      <div
        className={cn(
          'fixed bottom-6 right-6 w-[380px] max-w-[calc(100vw-1.5rem)] h-[580px] max-h-[calc(100vh-4rem)] bg-white rounded-2xl shadow-2xl flex flex-col z-50 border border-gray-200 overflow-hidden transition-all duration-300 origin-bottom-right',
          isOpen ? 'scale-100 opacity-100' : 'scale-90 opacity-0 pointer-events-none'
        )}
      >
        {/* Header */}
        <div className="bg-brand-600 text-white px-4 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            {/* Avatar Mike */}
            <div className="relative shrink-0">
              <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center font-bold text-lg select-none">
                M
              </div>
              <span className="absolute bottom-0 right-0 h-3 w-3 bg-green-400 rounded-full border-2 border-brand-600" />
            </div>
            <div>
              <p className="font-semibold text-sm leading-tight">Mike</p>
              <p className="text-[11px] text-brand-100 leading-tight">Suporte • Online agora</p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
            aria-label="Fechar chat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mensagens */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-gray-50">
          {messages.map(m => (
            <div
              key={m.id}
              className={cn(
                'flex items-end gap-2',
                m.role === 'user' ? 'flex-row-reverse' : 'flex-row'
              )}
            >
              {/* Avatar */}
              {m.role === 'assistant' && (
                <div className="shrink-0 h-8 w-8 rounded-full bg-brand-600 text-white flex items-center justify-center text-sm font-bold select-none">
                  M
                </div>
              )}

              {/* Bubble */}
              <div
                className={cn(
                  'max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
                  m.role === 'user'
                    ? 'bg-brand-600 text-white rounded-br-sm'
                    : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm shadow-sm'
                )}
              >
                {m.role === 'user' ? (
                  <span>{m.content}</span>
                ) : (
                  <div className="prose prose-sm max-w-none prose-p:my-1 prose-li:my-0 prose-p:leading-relaxed">
                    <ReactMarkdown
                      components={{
                        a: ({ node, ...props }) => (
                          <a
                            {...props}
                            className="text-brand-600 underline hover:opacity-80"
                            target="_blank"
                            rel="noopener noreferrer"
                          />
                        ),
                      }}
                    >
                      {m.content}
                    </ReactMarkdown>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Indicador de digitando */}
          {isLoading && (
            <div className="flex items-end gap-2">
              <div className="shrink-0 h-8 w-8 rounded-full bg-brand-600 text-white flex items-center justify-center text-sm font-bold select-none">
                M
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm flex items-center gap-1.5">
                <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="px-3 py-3 bg-white border-t border-gray-100 shrink-0">
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl pl-3 pr-1.5 py-1.5 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20 transition-all"
          >
            <input
              ref={inputRef}
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSubmit(e as unknown as React.FormEvent)
                }
              }}
              placeholder="Digite sua dúvida..."
              disabled={isLoading}
              className="flex-1 bg-transparent text-sm outline-none border-none focus:ring-0 placeholder:text-gray-400 text-gray-800"
            />
            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              className="h-8 w-8 shrink-0 bg-brand-600 hover:bg-brand-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg flex items-center justify-center transition-colors"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </form>
          <p className="text-center text-[10px] text-gray-400 mt-1.5">Suporte da Intellead • Tempo médio de resposta: imediato</p>
        </div>
      </div>
    </>
  )
}
