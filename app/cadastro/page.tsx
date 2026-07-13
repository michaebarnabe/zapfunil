'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Zap, Eye, EyeOff, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { schemaCadastro } from '@/lib/validations'

export default function CadastroPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    nome: '',
    email: '',
    senha: '',
    confirmarSenha: '',
    nomeAgencia: '',
    siteUrl: '',
    documentoResponsavel: '',
  })
  const [erros, setErros] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [erroGeral, setErroGeral] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)

  function atualizar(campo: string, valor: string) {
    setForm((prev) => ({ ...prev, [campo]: valor }))
    setErros((prev) => ({ ...prev, [campo]: '' }))
  }

  async function handleCadastro(e: React.FormEvent) {
    e.preventDefault()
    setErroGeral('')

    const resultado = schemaCadastro.safeParse(form)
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
      const resp = await fetch('/api/auth/cadastro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      const data = await resp.json()

      if (!resp.ok) {
        setErroGeral(data.mensagem || 'Erro ao criar conta')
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
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 shadow-lg shadow-brand-500/30">
              <Zap className="h-5 w-5 text-white fill-current" />
            </div>
            <span className="text-2xl font-bold text-gray-900">
              INTEL <span className="text-brand-500">LEADS</span>
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Comece seu teste grátis</h1>
          <p className="text-gray-500 mt-1">14 dias de acesso completo</p>
        </div>

        {/* Benefícios */}
        <div className="flex justify-center gap-4 mb-6 text-xs text-gray-500">
          {['14 dias de Trial', 'Acesso total', 'Sem cartão'].map((b) => (
            <span key={b} className="flex items-center gap-1">
              <CheckCircle className="h-3 w-3 text-brand-500" />
              {b}
            </span>
          ))}
        </div>

        {/* Card do formulário */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xl shadow-gray-200/50 p-8">
          <form onSubmit={handleCadastro} className="space-y-4" id="cadastro-form">
            {erroGeral && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
                {erroGeral}
              </div>
            )}

            <Input
              id="nome"
              type="text"
              label="Nome completo"
              placeholder="João Silva"
              value={form.nome}
              onChange={(e) => atualizar('nome', e.target.value)}
              error={erros.nome}
              autoComplete="name"
              required
            />

            <Input
              id="email-cadastro"
              type="email"
              label="E-mail"
              placeholder="seu@email.com"
              value={form.email}
              onChange={(e) => atualizar('email', e.target.value)}
              error={erros.email}
              autoComplete="email"
              required
            />

            <div className="pt-4 mt-4 border-t border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 mb-4">Dados da Agência</h3>
              <div className="space-y-4">
                <Input
                  id="nomeAgencia"
                  type="text"
                  label="Nome da Agência"
                  placeholder="Sua Agência"
                  value={form.nomeAgencia}
                  onChange={(e) => atualizar('nomeAgencia', e.target.value)}
                  error={erros.nomeAgencia}
                  required
                />
                
                <Input
                  id="documentoResponsavel"
                  type="text"
                  label="CNPJ ou CPF"
                  placeholder="00.000.000/0000-00"
                  value={form.documentoResponsavel}
                  onChange={(e) => atualizar('documentoResponsavel', e.target.value)}
                  error={erros.documentoResponsavel}
                  required
                />
                
                <Input
                  id="siteUrl"
                  type="url"
                  label="Site da Agência"
                  placeholder="https://sua-agencia.com.br"
                  value={form.siteUrl}
                  onChange={(e) => atualizar('siteUrl', e.target.value)}
                  error={erros.siteUrl}
                />
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 mb-4">Segurança</h3>
              <div className="relative">
              <Input
                id="senha-cadastro"
                type={mostrarSenha ? 'text' : 'password'}
                label="Senha"
                placeholder="Mínimo 6 caracteres"
                value={form.senha}
                onChange={(e) => atualizar('senha', e.target.value)}
                error={erros.senha}
                autoComplete="new-password"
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

            <Input
              id="confirmar-senha"
              type="password"
              label="Confirmar senha"
              placeholder="••••••••"
              value={form.confirmarSenha}
              onChange={(e) => atualizar('confirmarSenha', e.target.value)}
              error={erros.confirmarSenha}
              autoComplete="new-password"
              required
            />
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={loading}
              id="btn-cadastro"
            >
              {loading ? 'Criando conta...' : 'Começar meu teste grátis'}
            </Button>

            <p className="text-center text-xs text-gray-400">
              Ao criar uma conta, você concorda com os{' '}
              <Link href="/termos" className="underline hover:text-gray-600">Termos de Uso</Link>{' '}
              e a{' '}
              <Link href="/privacidade" className="underline hover:text-gray-600">Política de Privacidade</Link>.
            </p>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Já tem conta?{' '}
            <Link href="/login" className="font-semibold text-brand-600 hover:text-brand-700">
              Fazer login
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
