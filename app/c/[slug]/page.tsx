'use client'

import { useState, useEffect, use } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Phone, Mail, User, Sun, Moon, ArrowRight, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react'

interface LinkData {
  id: string
  nome_link: string
  slug: string
  numero_whatsapp: string
  mensagem: string
  pixel_meta_id: string | null
  pixel_google_id: string | null
  mensagem_contexto: boolean
  custom_logo_url: string | null
  custom_title: string | null
  custom_description: string | null
  custom_button_text: string | null
  custom_theme_color: string | null
}

interface PageProps {
  params: Promise<{ slug: string }>
}

export default function LeadCapturePage({ params }: PageProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  // Next.js 15: params é uma Promise
  const resolvedParams = use(params)
  const slug = resolvedParams.slug

  const [link, setLink] = useState<LinkData | null>(null)
  const [loadingLink, setLoadingLink] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  // Form State
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [telefone, setTelefone] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(true)

  // Load theme and link data on mount
  useEffect(() => {
    // Carrega tema do localStorage ou preferência do sistema
    const storedTheme = localStorage.getItem('zapfunil-visitor-theme')
    if (storedTheme) {
      setIsDarkMode(storedTheme === 'dark')
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      setIsDarkMode(prefersDark)
    }

    async function fetchLink() {
      try {
        const host = typeof window !== 'undefined' ? window.location.hostname : ''
        const res = await fetch(`/api/public/links/${slug}?host=${encodeURIComponent(host)}`)
        if (!res.ok) {
          throw new Error('Link não encontrado')
        }
        const data = await res.json()
        setLink(data)
      } catch (err: any) {
        setErrorMsg('Este link de atendimento não está ativo ou não existe.')
      } finally {
        setLoadingLink(false)
      }
    }
    if (slug) {
      fetchLink()
    }
  }, [slug])

  // Persist Theme Selection
  const toggleTheme = () => {
    const nextTheme = !isDarkMode
    setIsDarkMode(nextTheme)
    localStorage.setItem('zapfunil-visitor-theme', nextTheme ? 'dark' : 'light')
  }

  // Format Phone Input on change
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '')
    if (value.length > 11) value = value.slice(0, 11)

    // Formatação amigável: (XX) XXXXX-XXXX ou (XX) XXXX-XXXX
    let formatted = ''
    if (value.length > 0) {
      formatted = `(${value.slice(0, 2)}`
    }
    if (value.length > 2) {
      formatted += `) ${value.slice(2, 7)}`
    }
    if (value.length > 7) {
      formatted += `-${value.slice(7, 11)}`
    }

    setTelefone(formatted)
    if (formErrors.telefone) {
      setFormErrors(prev => ({ ...prev, telefone: '' }))
    }
  }

  // Form Validation
  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!nome.trim()) {
      errors.nome = 'Por favor, informe seu nome completo.'
    } else if (nome.trim().split(' ').length < 2) {
      errors.nome = 'Digite seu nome e sobrenome.'
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!email.trim()) {
      errors.email = 'O e-mail é obrigatório.'
    } else if (!emailRegex.test(email.trim())) {
      errors.email = 'Informe um endereço de e-mail válido.'
    }

    const cleanPhone = telefone.replace(/\D/g, '')
    if (!cleanPhone) {
      errors.telefone = 'O telefone/WhatsApp é obrigatório.'
    } else if (cleanPhone.length < 10) {
      errors.telefone = 'Informe um número de telefone com DDD válido.'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  // Handle Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm() || !link) return

    setSubmitting(true)
    
    // Captura parâmetros de UTM
    const utmSource = searchParams.get('utm_source') || searchParams.get('src') || ''
    const utmCampaign = searchParams.get('utm_campaign') || ''
    const vId = searchParams.get('v_id') || ''

    try {
      // 1. Envia o lead para o servidor
      const res = await fetch('/api/public/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          v_id: vId,
          nome: nome.trim(),
          email: email.trim(),
          telefone: telefone.replace(/\D/g, ''),
          slug,
          utm_source: utmSource,
          utm_campaign: utmCampaign
        })
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Erro ao registrar contato')
      }

      // 2. Dispara pixels de rastreamento no navegador se configurado
      if (typeof window !== 'undefined') {
        // Pixel do Meta
        if (link.pixel_meta_id && (window as any).fbq) {
          (window as any).fbq('trackSingle', link.pixel_meta_id, 'Lead', {
            content_name: link.nome_link,
            status: 'success'
          })
        }
        
        // Google Tag
        if (link.pixel_google_id && (window as any).gtag) {
          (window as any).gtag('event', 'conversion', {
            'send_to': `${link.pixel_google_id}/lead_capture`,
            'value': 1.0,
            'currency': 'BRL'
          })
        }
      }

      // 3. Pequeno delay para animar e garantir disparos de pixels
      setTimeout(() => {
        window.location.href = data.whatsappUrl
      }, 800)

    } catch (err: any) {
      console.error(err)
      setFormErrors({ geral: err.message || 'Falha de conexão. Tente novamente.' })
      setSubmitting(false)
    }
  }

  // Injetar scripts de pixel dinamicamente se configurados
  useEffect(() => {
    if (!link) return

    // Injeta Meta Pixel se houver ID
    if (link.pixel_meta_id && typeof window !== 'undefined') {
      const fbScript = document.createElement('script')
      fbScript.innerHTML = `
        !function(f,b,e,v,n,t,s)
        {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t,s)}(window, document,'script',
        'https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', '${link.pixel_meta_id}');
        fbq('track', 'PageView');
      `
      document.head.appendChild(fbScript)
    }

    // Injeta Google Ads Conversion Tag se houver ID
    if (link.pixel_google_id && typeof window !== 'undefined') {
      const gScript = document.createElement('script')
      gScript.src = `https://www.googletagmanager.com/gtag/js?id=${link.pixel_google_id}`
      gScript.async = true
      document.head.appendChild(gScript)

      const gInitScript = document.createElement('script')
      gInitScript.innerHTML = `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${link.pixel_google_id}');
      `
      document.head.appendChild(gInitScript)
    }
  }, [link])

  if (loadingLink) {
    return (
      <div className={`min-h-screen flex items-center justify-center transition-colors duration-300 ${isDarkMode ? 'bg-[#090D16] text-white' : 'bg-gray-50 text-gray-900'}`}>
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500 mx-auto"></div>
          <p className="text-sm font-semibold tracking-wide">Carregando canal seguro...</p>
        </div>
      </div>
    )
  }

  if (errorMsg) {
    return (
      <div className={`min-h-screen flex items-center justify-center transition-colors duration-300 ${isDarkMode ? 'bg-[#090D16] text-white' : 'bg-gray-50 text-gray-900'}`}>
        <div className="max-w-md mx-auto px-6 text-center space-y-6">
          <div className="h-16 w-16 bg-red-100 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-red-200/20">
            <ShieldAlert className="h-8 w-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-black">Link indisponível</h2>
          <p className="text-gray-400 text-sm leading-relaxed">{errorMsg}</p>
          <button 
            onClick={() => router.push('/')}
            className="px-6 py-3 bg-brand-600 text-white rounded-xl font-bold shadow-lg hover:bg-brand-700 transition-all text-xs"
          >
            Voltar para o início
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={`min-h-screen flex flex-col justify-between transition-colors duration-300 ${isDarkMode ? 'bg-[#090D16] text-white' : 'bg-gray-50 text-gray-900'}`}>
      
      {/* Top Header */}
      <header className="max-w-6xl mx-auto w-full px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          {link?.custom_logo_url ? (
            <img src={link.custom_logo_url} alt="Logo" className="h-8 object-contain" />
          ) : (
            <span className="font-black text-lg tracking-wider">
              INTEL<span className="text-brand-500">LEADS</span>
            </span>
          )}
        </div>
        <button 
          onClick={toggleTheme}
          className={`p-2.5 rounded-xl border transition-all ${isDarkMode ? 'bg-gray-900/50 border-gray-800 text-yellow-400 hover:bg-gray-800' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-100'}`}
          aria-label="Alternar tema"
        >
          {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </header>

      {/* Main Form Area */}
      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="max-w-md w-full space-y-8 animate-fade-in">
          
          {/* Headline */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/10 text-brand-400 border border-brand-500/20 text-xs font-bold mb-2">
              <Sparkles className="h-3 w-3" />
              Atendimento Exclusivo
            </div>
            <h1 className="text-3xl font-black tracking-tight leading-none md:text-4xl">
              {link?.custom_title || 'Fale conosco pelo WhatsApp'}
            </h1>
            <p className="text-sm text-gray-400 max-w-sm mx-auto">
              {link?.custom_description || 'Preencha os dados abaixo de forma rápida para iniciar seu contato direto com a nossa equipe.'}
            </p>
          </div>

          {/* Form Card */}
          <div className={`rounded-3xl border shadow-xl p-8 transition-all ${isDarkMode ? 'bg-gray-900/30 backdrop-blur-xl border-gray-800/80 shadow-black/40' : 'bg-white border-gray-200/80 shadow-gray-200/50'}`}>
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {formErrors.geral && (
                <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-medium flex gap-2">
                  <ShieldAlert className="h-4 w-4 flex-shrink-0" />
                  {formErrors.geral}
                </div>
              )}

              {/* Name field */}
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-wider text-gray-400 block" htmlFor="nome">
                  Nome Completo
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    id="nome"
                    type="text"
                    placeholder="Seu nome completo"
                    value={nome}
                    onChange={(e) => {
                      setNome(e.target.value)
                      if (formErrors.nome) setFormErrors(prev => ({ ...prev, nome: '' }))
                    }}
                    disabled={submitting}
                    className={`w-full pl-12 pr-4 py-3.5 rounded-2xl border text-sm transition-all focus:ring-2 focus:ring-brand-500 outline-none ${isDarkMode ? 'bg-gray-950/60 border-gray-800 text-white focus:bg-gray-950' : 'bg-gray-50 border-gray-200 text-gray-950 focus:bg-white'}`}
                  />
                </div>
                {formErrors.nome && (
                  <p className="text-[11px] text-red-500 font-bold">{formErrors.nome}</p>
                )}
              </div>

              {/* Email field */}
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-wider text-gray-400 block" htmlFor="email">
                  E-mail
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    id="email"
                    type="email"
                    placeholder="exemplo@email.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (formErrors.email) setFormErrors(prev => ({ ...prev, email: '' }))
                    }}
                    disabled={submitting}
                    className={`w-full pl-12 pr-4 py-3.5 rounded-2xl border text-sm transition-all focus:ring-2 focus:ring-brand-500 outline-none ${isDarkMode ? 'bg-gray-950/60 border-gray-800 text-white focus:bg-gray-950' : 'bg-gray-50 border-gray-200 text-gray-950 focus:bg-white'}`}
                  />
                </div>
                {formErrors.email && (
                  <p className="text-[11px] text-red-500 font-bold">{formErrors.email}</p>
                )}
              </div>

              {/* Phone field */}
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-wider text-gray-400 block" htmlFor="telefone">
                  WhatsApp (com DDD)
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    id="telefone"
                    type="tel"
                    placeholder="(99) 99999-9999"
                    value={telefone}
                    onChange={handlePhoneChange}
                    disabled={submitting}
                    className={`w-full pl-12 pr-4 py-3.5 rounded-2xl border text-sm transition-all focus:ring-2 focus:ring-brand-500 outline-none ${isDarkMode ? 'bg-gray-950/60 border-gray-800 text-white focus:bg-gray-950' : 'bg-gray-50 border-gray-200 text-gray-950 focus:bg-white'}`}
                  />
                </div>
                {formErrors.telefone && (
                  <p className="text-[11px] text-red-500 font-bold">{formErrors.telefone}</p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                style={{ backgroundColor: link?.custom_theme_color || '#25D366' }}
                className={`w-full disabled:bg-gray-500 text-white py-4 rounded-2xl font-black text-sm tracking-wide shadow-lg transition-all flex items-center justify-center gap-2 group cursor-pointer hover:brightness-110`}
              >
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                    Redirecionando para o WhatsApp...
                  </>
                ) : (
                  <>
                    {link?.custom_button_text || 'Iniciar Conversa no WhatsApp'}
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[10px] text-gray-400 font-medium">
                <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                Dados seguros e criptografados pela LGPD.
              </div>

            </form>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto w-full px-6 py-6 text-center text-xs text-gray-500">
        <p>© {new Date().getFullYear()} IntelLead. Todos os direitos reservados.</p>
      </footer>

    </div>
  )
}
