'use client'

import { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, Headphones, Loader2 } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { cn } from '@/lib/utils'

type Message = { id: string; role: string; content: string }

const WELCOME_MESSAGE: Message = {
  id: 'welcome',
  role: 'assistant',
  content: `Olá! 👋 Meu nome é **Mike** e sou o especialista em suporte da plataforma.\n\nEstou aqui para te ajudar com qualquer dúvida sobre o funcionamento, configuração de domínios, links, relatórios e muito mais.\n\n**Como posso te ajudar hoje?**`,
}

export function SupportChat() {
  const [isOpen, setIsOpen] = useState(false)
  const [showBubble, setShowBubble] = useState(true)
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Esconde o balão após 8 segundos
  useEffect(() => {
    const t = setTimeout(() => setShowBubble(false), 8000)
    return () => clearTimeout(t)
  }, [])

  // Esconde o balão quando o chat é aberto
  const handleOpen = () => {
    setIsOpen(true)
    setShowBubble(false)
  }

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputValue.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
    }
    const newMessages = [...messages, userMessage]
    setMessages(newMessages)
    setInputValue('')
    setIsLoading(true)

    const assistantMessageId = (Date.now() + 1).toString()
    setMessages(prev => [...prev, { id: assistantMessageId, role: 'assistant', content: '' }])

    try {
      // Envia apenas mensagens reais (sem a de boas-vindas)
      const chatHistory = newMessages
        .filter(m => m.id !== 'welcome')
        .map(m => ({ role: m.role, content: m.content }))

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: chatHistory }),
      })

      if (!res.ok) {
        const errData = await res.text()
        throw new Error(`API error ${res.status}: ${errData}`)
      }

      const reader = res.body?.getReader()
      if (!reader) throw new Error('No reader available')

      const decoder = new TextDecoder()
      let assistantContent = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        // toTextStreamResponse envia texto puro, sem wrapper
        const chunk = decoder.decode(value, { stream: true })
        assistantContent += chunk

        setMessages(prev =>
          prev.map(m =>
            m.id === assistantMessageId ? { ...m, content: assistantContent } : m
          )
        )
      }

      // Se após o loop o conteúdo ainda estiver vazio, há algo errado
      if (!assistantContent) {
        setMessages(prev =>
          prev.map(m =>
            m.id === assistantMessageId
              ? { ...m, content: 'Desculpe, não consegui processar sua pergunta. Tente novamente.' }
              : m
          )
        )
      }
    } catch (err) {
      console.error('Chat error:', err)
      setMessages(prev =>
        prev.map(m =>
          m.id === assistantMessageId
            ? { ...m, content: 'Ocorreu um erro ao processar sua mensagem. Por favor, tente novamente.' }
            : m
        )
      )
    } finally {
      setIsLoading(false)
    }
  }

  // Auto-scroll para a última mensagem
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  return (
    <>
      {/* Balão "Posso te ajudar?" */}
      {showBubble && !isOpen && (
        <div
          className="fixed bottom-[5.5rem] right-6 z-50 animate-fadeIn cursor-pointer"
          onClick={handleOpen}
        >
          <div className="bg-white text-gray-800 text-sm font-medium px-4 py-2.5 rounded-2xl rounded-br-sm shadow-lg border border-gray-100 whitespace-nowrap">
            💬 Posso te ajudar?
          </div>
          <div className="absolute -bottom-2 right-3 w-0 h-0 border-l-[8px] border-l-transparent border-t-[8px] border-t-white" />
        </div>
      )}

      {/* Botão Flutuante */}
      <button
        onClick={handleOpen}
        className={cn(
          "fixed bottom-6 right-6 h-14 w-14 bg-brand-600 hover:bg-brand-700 text-white rounded-full flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-105 z-50",
          isOpen ? "scale-0 opacity-0 pointer-events-none" : "scale-100 opacity-100"
        )}
        aria-label="Abrir chat de suporte"
      >
        <Headphones className="h-6 w-6" />
      </button>

      {/* Janela de Chat */}
      <div
        className={cn(
          "fixed bottom-6 right-6 w-[380px] max-w-[calc(100vw-2rem)] h-[600px] max-h-[calc(100vh-4rem)] bg-white rounded-2xl shadow-2xl flex flex-col z-50 transition-all duration-300 origin-bottom-right border border-gray-200 overflow-hidden",
          isOpen ? "scale-100 opacity-100" : "scale-95 opacity-0 pointer-events-none"
        )}
      >
        {/* Header */}
        <div className="bg-brand-600 text-white p-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="relative shrink-0">
              <div className="bg-white/20 h-10 w-10 rounded-full flex items-center justify-center font-bold text-lg">
                M
              </div>
              <span className="absolute bottom-0 right-0 h-3 w-3 bg-green-400 rounded-full border-2 border-brand-600" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">Mike</h3>
              <p className="text-[10px] text-brand-100 opacity-90">Especialista em Suporte • Online</p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Área de Mensagens */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
          {messages.map((m) => (
            <div
              key={m.id}
              className={cn(
                "flex gap-2.5 items-end",
                m.role === 'user' ? "flex-row-reverse" : "flex-row"
              )}
            >
              {m.role !== 'user' && (
                <div className="shrink-0 w-8 h-8 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold text-sm">
                  M
                </div>
              )}
              <div
                className={cn(
                  "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm",
                  m.role === 'user'
                    ? "bg-brand-600 text-white rounded-br-sm"
                    : "bg-white border border-gray-100 shadow-sm text-gray-800 rounded-bl-sm"
                )}
              >
                {m.role === 'user' ? (
                  m.content
                ) : m.content === '' ? (
                  <span className="flex items-center gap-2 text-gray-400">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-xs">Digitando...</span>
                  </span>
                ) : (
                  <div className="prose prose-sm max-w-none prose-p:leading-snug prose-li:my-0 prose-p:my-1">
                    <ReactMarkdown
                      components={{
                        a: ({ node, ...props }) => (
                          <a {...props} className="text-brand-600 hover:underline" target="_blank" rel="noopener noreferrer" />
                        )
                      }}
                    >
                      {m.content}
                    </ReactMarkdown>
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && messages[messages.length - 1]?.role !== 'user' && messages[messages.length - 1]?.content === '' && (
            <div />
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Área de Input */}
        <div className="p-3 bg-white border-t border-gray-100 shrink-0">
          <form
            onSubmit={handleManualSubmit}
            className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-2 py-1.5 focus-within:ring-2 focus-within:ring-brand-500/20 focus-within:border-brand-500 transition-all"
          >
            <input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleManualSubmit(e as unknown as React.FormEvent)
                }
              }}
              placeholder="Digite sua dúvida..."
              className="flex-1 bg-transparent border-none focus:outline-none focus:ring-0 text-sm px-2 py-1 placeholder:text-gray-400"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              className="h-8 w-8 shrink-0 bg-brand-600 text-white rounded-lg flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:bg-brand-700 transition-colors"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </form>
        </div>
      </div>
    </>
  )
}
