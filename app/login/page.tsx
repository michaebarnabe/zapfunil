'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Zap, Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { schemaLogin } from '@/lib/validations'

export default function LoginPage() {
  const router = useRouter()
  const [form, setForm] = useState({ email: '', senha: '' })
  const [erros, setErros] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [erroGeral, setErroGeral] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)

  function atualizar(campo: string, valor: string) {
    setForm((prev) => ({ ...prev, [campo]: valor }))
    setErros((prev) => ({ ...prev, [campo]: '' }))
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setErroGeral('')

    // Validação client-side
    const resultado = schemaLogin.safeParse(form)
    if (!resultado.success) {
      const fieldErrors: Record<string, string> = {}
      resultado.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[String(err.path[0])] = err.message
      })
      setErros(fieldErrors)
      return
    }

    setLoading(true)
    try {
      const resp = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      const data = await resp.json()

      if (!resp.ok) {
        setErroGeral(data.mensagem || 'Erro ao fazer login')
        return
      }

      router.push('/dashboard')
      router.refresh()
    } catch {
      setErroGeral('Erro de conexão. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-brand-50/30 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 group mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 shadow-lg shadow-brand-500/30">
              <Zap className="h-5 w-5 text-white fill-current" />
            </div>
            <span className="text-2xl font-bold text-gray-900">
              INTEL <span className="text-brand-500">LEADS</span>
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Bem-vindo de volta</h1>
          <p className="text-gray-500 mt-1">Entre na sua conta</p>
        </div>

        {/* Card do formulário */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xl shadow-gray-200/50 p-8">
          <form onSubmit={handleLogin} className="space-y-5" id="login-form">
            {erroGeral && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
                {erroGeral}
              </div>
            )}

            <Input
              id="email"
              type="email"
              label="E-mail"
              placeholder="seu@email.com"
              value={form.email}
              onChange={(e) => atualizar('email', e.target.value)}
              error={erros.email}
              autoComplete="email"
              required
            />

            <div className="relative">
              <Input
                id="senha"
                type={mostrarSenha ? 'text' : 'password'}
                label="Senha"
                placeholder="••••••••"
                value={form.senha}
                onChange={(e) => atualizar('senha', e.target.value)}
                error={erros.senha}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="absolute right-3 top-[34px] text-gray-400 hover:text-gray-600 transition-colors"
                onClick={() => setMostrarSenha(!mostrarSenha)}
                aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
              >
                {mostrarSenha ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <div className="flex items-center justify-end">
              <Link
                href="/login/recuperar"
                className="text-xs font-semibold text-brand-600 hover:text-brand-700 transition-colors"
                id="link-recuperar-senha"
              >
                Esqueci minha senha
              </Link>
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={loading}
              id="btn-login"
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Não tem conta?{' '}
            <Link href="/cadastro" className="font-semibold text-brand-600 hover:text-brand-700">
              Criar conta grátis
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
