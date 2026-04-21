'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Zap, Eye, EyeOff, ShieldCheck, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { schemaResetar } from '@/lib/validations'

function ResetarForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')

  const [form, setForm] = useState({ senha: '', confirmarSenha: '' })
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(false)
  const [sucesso, setSucesso] = useState(false)
  const [mostrarSenha, setMostrarSenha] = useState(false)

  useEffect(() => {
    if (!token) {
      setErro('Token de recuperação não encontrado. Solicite um novo link.')
    }
  }, [token])

  async function handleResetar(e: React.FormEvent) {
    e.preventDefault()
    setErro('')

    if (!token) {
      setErro('Token inválido ou expirado.')
      return
    }

    // Validação client-side
    const validacao = schemaResetar.safeParse({ token, ...form })
    if (!validacao.success) {
      setErro(validacao.error.errors[0].message)
      return
    }

    setLoading(true)
    try {
      const resp = await fetch('/api/auth/resetar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, ...form }),
      })

      const data = await resp.json()

      if (!resp.ok) {
        setErro(data.mensagem || 'Erro ao redefinir senha')
        return
      }

      setSucesso(true)
      // Redireciona após 3 segundos
      setTimeout(() => {
        router.push('/login')
      }, 3000)
    } catch {
      setErro('Erro de conexão. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-xl shadow-gray-200/50 p-8">
      {!sucesso ? (
        <form onSubmit={handleResetar} className="space-y-5">
          {erro && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
              {erro}
            </div>
          )}

          <div className="relative">
            <Input
              id="senha"
              type={mostrarSenha ? 'text' : 'password'}
              label="Nova Senha"
              placeholder="••••••••"
              value={form.senha}
              onChange={(e) => setForm(prev => ({ ...prev, senha: e.target.value }))}
              required
            />
            <button
              type="button"
              className="absolute right-3 top-[34px] text-gray-400 hover:text-gray-600 transition-colors"
              onClick={() => setMostrarSenha(!mostrarSenha)}
            >
              {mostrarSenha ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <Input
            id="confirmarSenha"
            type={mostrarSenha ? 'text' : 'password'}
            label="Confirmar Nova Senha"
            placeholder="••••••••"
            value={form.confirmarSenha}
            onChange={(e) => setForm(prev => ({ ...prev, confirmarSenha: e.target.value }))}
            required
          />

          <Button 
            type="submit" 
            className="w-full" 
            size="lg" 
            loading={loading}
            disabled={!token}
          >
            {loading ? 'Salvando...' : 'Alterar senha'}
          </Button>
        </form>
      ) : (
        <div className="text-center py-4">
          <div className="mx-auto h-16 w-16 rounded-full bg-emerald-50 flex items-center justify-center mb-6">
            <CheckCircle2 className="h-10 w-10 text-emerald-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Senha alterada!</h2>
          <p className="text-gray-500 mb-8 px-2">
            Sua senha foi redefinida com sucesso. Redirecionando para o login em instantes...
          </p>
          <Link href="/login" className="block text-brand-600 font-semibold hover:underline">
            Clique aqui se não for redirecionado
          </Link>
        </div>
      )}
    </div>
  )
}

export default function ResetarPage() {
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
          <h1 className="text-2xl font-bold text-gray-900">Nova senha</h1>
          <p className="text-gray-500 mt-1">Crie uma senha segura para sua conta</p>
        </div>

        <Suspense fallback={
          <div className="bg-white rounded-2xl border border-gray-100 shadow-xl p-8 flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
          </div>
        }>
          <ResetarForm />
        </Suspense>
      </div>
    </div>
  )
}
