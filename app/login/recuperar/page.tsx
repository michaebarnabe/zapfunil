'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Zap, ArrowLeft, Mail, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { schemaRecuperar } from '@/lib/validations'

export default function RecuperarPage() {
  const [email, setEmail] = useState('')
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(false)
  const [sucesso, setSucesso] = useState(false)

  async function handleRecuperar(e: React.FormEvent) {
    e.preventDefault()
    setErro('')

    const validacao = schemaRecuperar.safeParse({ email })
    if (!validacao.success) {
      setErro(validacao.error.errors[0].message)
      return
    }

    setLoading(true)
    try {
      const resp = await fetch('/api/auth/recuperar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      const data = await resp.json()
      
      if (!resp.ok) {
        setErro(data.mensagem || 'Erro ao processar solicitação')
        return
      }

      setSucesso(true)
    } catch {
      setErro('Erro de conexão. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-brand-50/30 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 group mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 shadow-lg shadow-brand-500/30">
              <Zap className="h-5 w-5 text-white fill-current" />
            </div>
            <span className="text-2xl font-bold text-gray-900">
              INTEL <span className="text-brand-500">LEADS</span>
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Recuperar senha</h1>
          <p className="text-gray-500 mt-1">Enviaremos um link para o seu e-mail</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-xl shadow-gray-200/50 p-8">
          {!sucesso ? (
            <form onSubmit={handleRecuperar} className="space-y-6">
              {erro && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
                  {erro}
                </div>
              )}

              <Input
                id="email-recuperar"
                type="email"
                label="E-mail"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <Button type="submit" className="w-full" size="lg" loading={loading}>
                {loading ? 'Enviando...' : 'Enviar link de recuperação'}
              </Button>

              <Link href="/login" className="flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors">
                <ArrowLeft className="h-4 w-4" />
                Voltar para o login
              </Link>
            </form>
          ) : (
            <div className="text-center py-4">
              <div className="mx-auto h-16 w-16 rounded-full bg-emerald-50 flex items-center justify-center mb-6">
                <CheckCircle2 className="h-10 w-10 text-emerald-500" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">E-mail enviado!</h2>
              <p className="text-gray-500 mb-8 px-2">
                Se este e-mail estiver cadastrado, você receberá um link para redefinir sua senha em instantes. Verifique também sua pasta de spam.
              </p>
              <Link href="/login" className="block">
                <Button variant="secondary" className="w-full">
                  Voltar para o login
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
