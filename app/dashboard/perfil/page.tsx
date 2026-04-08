'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { User, Mail, Phone, Lock, Save, Key, AlertCircle, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'

export default function PerfilPage() {
  const [loading, setLoading] = useState(false)
  const [usuario, setUsuario] = useState({
    nome: '',
    email: '',
    telefone: '',
    role: 'user'
  })

  // Estados para troca de senha
  const [senhas, setSenhas] = useState({
    atual: '',
    nova: '',
    confirmar: ''
  })

  useEffect(() => {
    async function carregarPerfil() {
      const res = await fetch('/api/auth/me')
      const data = await res.json()
      if (data.usuario) {
        setUsuario({
          nome: data.usuario.nome || '',
          email: data.usuario.email || '',
          telefone: data.usuario.telefone || '',
          role: data.usuario.role || 'user'
        })
      }
    }
    carregarPerfil()
  }, [])

  const handleSalvarDados = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/auth/perfil', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: 'dados',
          nome: usuario.nome,
          email: usuario.email,
          telefone: usuario.telefone
        })
      })

      const data = await res.json()
      if (res.ok) {
        toast.success(data.mensagem)
      } else {
        toast.error(data.mensagem)
      }
    } catch (err) {
      toast.error('Erro ao conectar com o servidor')
    } finally {
      setLoading(false)
    }
  }

  const handleTrocarSenha = async (e: React.FormEvent) => {
    e.preventDefault()
    if (senhas.nova !== senhas.confirmar) {
      toast.error('As novas senhas não coincidem')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/perfil', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: 'senha',
          senhaAtual: senhas.atual,
          novaSenha: senhas.nova
        })
      })

      const data = await res.json()
      if (res.ok) {
        toast.success(data.mensagem)
        setSenhas({ atual: '', nova: '', confirmar: '' })
      } else {
        toast.error(data.mensagem)
      }
    } catch (err) {
      toast.error('Erro ao conectar com o servidor')
    } finally {
      setLoading(false)
    }
  }

  // Avatar dinâmico usando DiceBear baseado nas iniciais
  const avatarUrl = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(usuario.nome)}&backgroundColor=22c55e&fontFamily=Arial&fontWeight=700`

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Meu Perfil</h1>
        <p className="text-gray-500">Gerencie suas informações pessoais e segurança da conta.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Coluna Esquerda: Avatar e Info rápida */}
        <div className="md:col-span-1 space-y-6">
          <Card className="border-none shadow-sm overflow-hidden">
            <div className="h-24 bg-gradient-to-r from-brand-500 to-brand-600"></div>
            <CardContent className="relative pt-12 text-center">
              <div className="absolute -top-12 left-1/2 -translate-x-1/2">
                <div className="h-24 w-24 rounded-2xl border-4 border-white bg-white shadow-lg overflow-hidden">
                  <img src={avatarUrl} alt={usuario.nome} className="h-full w-full object-cover" />
                </div>
              </div>
              <h2 className="text-xl font-bold text-gray-900">{usuario.nome || 'Usuário'}</h2>
              <p className="text-sm text-gray-500 mb-4">{usuario.email}</p>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold uppercase tracking-wider">
                Plano {usuario.role === 'admin' ? 'ADMIN' : 'PRO'}
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-blue-50/50">
            <CardContent className="pt-6">
              <div className="flex gap-3">
                <div className="h-10 w-10 flex-shrink-0 flex items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                  <AlertCircle className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-blue-900">Dica de Segurança</h4>
                  <p className="text-xs text-blue-700 mt-1 leading-relaxed">
                    Nunca compartilhe sua senha com terceiros. Recomendamos alterá-la a cada 90 dias.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Coluna Direita: Formulários */}
        <div className="md:col-span-2 space-y-8">
          {/* Dados Pessoais */}
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="h-5 w-5 text-brand-500" />
                Informações Pessoais
              </CardTitle>
              <CardDescription>Mantenha seus dados de contato atualizados.</CardDescription>
            </CardHeader>
            <form onSubmit={handleSalvarDados}>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Nome Completo</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input 
                        value={usuario.nome}
                        onChange={e => setUsuario({...usuario, nome: e.target.value})}
                        className="pl-10" 
                        placeholder="Seu nome"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Telefone / WhatsApp</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input 
                        value={usuario.telefone}
                        onChange={e => setUsuario({...usuario, telefone: e.target.value})}
                        className="pl-10" 
                        placeholder="Ex: 5511999999999" 
                      />
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">E-mail</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input 
                      value={usuario.email}
                      onChange={e => setUsuario({...usuario, email: e.target.value})}
                      type="email"
                      className="pl-10" 
                      placeholder="seu@email.com"
                      required
                    />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="bg-gray-50/50 justify-end border-t border-gray-100 py-4">
                <Button type="submit" disabled={loading} className="gap-2">
                  <Save className="h-4 w-4" />
                  Salvar Alterações
                </Button>
              </CardFooter>
            </form>
          </Card>

          {/* Segurança / Senha */}
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Lock className="h-5 w-5 text-amber-500" />
                Segurança
              </CardTitle>
              <CardDescription>Altere sua senha de acesso ao sistema.</CardDescription>
            </CardHeader>
            <form onSubmit={handleTrocarSenha}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Senha Atual</label>
                  <div className="relative">
                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input 
                      type="password"
                      value={senhas.atual}
                      onChange={e => setSenhas({...senhas, atual: e.target.value})}
                      className="pl-10" 
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Nova Senha</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input 
                        type="password"
                        value={senhas.nova}
                        onChange={e => setSenhas({...senhas, nova: e.target.value})}
                        className="pl-10" 
                        placeholder="••••••••"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Confirmar Nova Senha</label>
                    <div className="relative">
                      <CheckCircle2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input 
                        type="password"
                        value={senhas.confirmar}
                        onChange={e => setSenhas({...senhas, confirmar: e.target.value})}
                        className="pl-10" 
                        placeholder="••••••••"
                        required
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="bg-gray-50/50 justify-end border-t border-gray-100 py-4">
                <Button type="submit" variant="secondary" disabled={loading} className="gap-2">
                  <Key className="h-4 w-4" />
                  Atualizar Senha
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      </div>
    </div>
  )
}
