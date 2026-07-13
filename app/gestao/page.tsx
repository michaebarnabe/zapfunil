'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  Users, 
  Zap, 
  Clock, 
  Search, 
  Calendar, 
  MoreVertical, 
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Settings,
  Building2,
  Plus
} from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface Cliente {
  id: string
  nome: string
  email: string
  telefone: string
  role: string
  data_criacao: string
  plano: string
  plano_expiracao?: string
  trial_expires_at?: string
}

export default function GestaoPage() {
  const [loading, setLoading] = useState(true)
  const [abaAtiva, setAbaAtiva] = useState<'usuarios' | 'agencias' | 'config' | null>(null)
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [agencias, setAgencias] = useState<any[]>([])
  const [loadingAgencias, setLoadingAgencias] = useState(false)
  const [metricas, setMetricas] = useState({ total: 0, trials: 0, pros: 0, expirando: 0, dominios: 0 })
  const [busca, setBusca] = useState('')
  const [buscaAgencia, setBuscaAgencia] = useState('')
  const [whitelist, setWhitelist] = useState<any[]>([])
  const [novoEmail, setNovoEmail] = useState('')
  const [origemEmail, setOrigemEmail] = useState('')
  const [loadingWhitelist, setLoadingWhitelist] = useState(false)
  const [editando, setEditando] = useState<Cliente | null>(null)
  const [salvando, setSalvando] = useState(false)
  const [nomeInfluencer, setNomeInfluencer] = useState('')
  const [loadingInfluencer, setLoadingInfluencer] = useState(false)

  const [modalAgenciaAberto, setModalAgenciaAberto] = useState(false)
  const [formAgencia, setFormAgencia] = useState({
    nome_fantasia: '', slug_dominio: '', site_url: '', documento_responsavel: '', cor_primaria: '#25D366',
    dono: { nome: '', email: '', senha: '' }
  })
  const [salvandoAgencia, setSalvandoAgencia] = useState(false)

  useEffect(() => {
    setAbaAtiva('usuarios')
  }, [])

  const carregarDados = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/gestao/clientes')
      const data = await res.json()
      if (data.usuarios) {
        setClientes(data.usuarios)
        setMetricas(data.metricas)
      }
    } catch (err) {
      console.error('Erro ao carregar dados de gestão')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    carregarDados()
  }, [])

  useEffect(() => {
    if (abaAtiva === 'config') {
      carregarWhitelist()
    } else if (abaAtiva === 'agencias') {
      carregarAgencias()
    }
  }, [abaAtiva])

  const carregarAgencias = async () => {
    try {
      setLoadingAgencias(true)
      const res = await fetch('/api/gestao/agencias')
      const data = await res.json()
      if (data.agencias) {
        setAgencias(data.agencias)
      }
    } catch (err) {
      console.error('Erro ao carregar agências')
    } finally {
      setLoadingAgencias(false)
    }
  }

  const carregarWhitelist = async () => {
    try {
      const res = await fetch('/api/gestao/config')
      const data = await res.json()
      if (data.whitelist) {
        setWhitelist(data.whitelist)
      }
    } catch (err) {
      console.error('Erro ao carregar whitelist')
    }
  }

  const adicionarEmail = async () => {
    if (!novoEmail.trim()) return
    setLoadingWhitelist(true)
    try {
      const res = await fetch('/api/gestao/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'whitelist', value: novoEmail.trim(), label: origemEmail })
      })
      if (res.ok) {
        toast.success('E-mail adicionado à whitelist')
        setNovoEmail('')
        setOrigemEmail('')
        carregarWhitelist()
      } else {
        const data = await res.json()
        toast.error(data.mensagem || 'Erro ao adicionar')
      }
    } catch (err) {
      toast.error('Erro ao adicionar')
    } finally {
      setLoadingWhitelist(false)
    }
  }

  const registrarInfluencer = async () => {
    if (!novoEmail.trim() || !nomeInfluencer.trim()) {
      toast.error('Nome e E-mail são obrigatórios')
      return
    }
    setLoadingInfluencer(true)
    try {
      const res = await fetch('/api/gestao/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          type: 'register-influencer', 
          value: novoEmail.trim(), 
          nome: nomeInfluencer.trim(),
          label: origemEmail.trim()
        })
      })
      if (res.ok) {
        toast.success('Influenciador registrado e e-mail enviado!')
        setNovoEmail('')
        setNomeInfluencer('')
        setOrigemEmail('')
        carregarWhitelist()
      } else {
        const data = await res.json()
        toast.error(data.mensagem || 'Erro ao registrar')
      }
    } catch (err) {
      toast.error('Erro ao registrar influenciador')
    } finally {
      setLoadingInfluencer(false)
    }
  }

  const removerEmail = async (id: string) => {
    if (!confirm('Remover este e-mail da whitelist?')) return
    try {
      const res = await fetch(`/api/gestao/config?id=${id}&type=whitelist`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Removido da whitelist')
        carregarWhitelist()
      }
    } catch (err) {
      toast.error('Erro ao remover')
    }
  }


  const handleSalvarAlteracoes = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editando) return

    setSalvando(true)
    try {
      const res = await fetch(`/api/gestao/clientes/${editando.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plano: editando.plano,
          plano_expiracao: editando.plano === 'pro' ? editando.plano_expiracao : null,
          trial_expires_at: editando.plano === 'trial' ? editando.trial_expires_at : null,
          role: editando.role
        })
      })

      if (res.ok) {
        toast.success('Cliente atualizado com sucesso')
        setEditando(null)
        carregarDados()
      } else {
        const data = await res.json()
        toast.error(data.mensagem)
      }
    } catch (err) {
      toast.error('Erro ao salvar alterações')
    } finally {
      setSalvando(false)
    }
  }

  const handleExcluirCliente = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir permanentemente esta conta? Esta ação não pode ser desfeita.')) return

    try {
      const res = await fetch(`/api/gestao/clientes/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Conta excluída com sucesso')
        setEditando(null)
        carregarDados()
      } else {
        const data = await res.json()
        toast.error(data.mensagem)
      }
    } catch (err) {
      toast.error('Erro ao excluir conta')
    }
  }

  const handleSalvarNovaAgencia = async (e: React.FormEvent) => {
    e.preventDefault()
    setSalvandoAgencia(true)
    try {
      const res = await fetch('/api/gestao/agencias', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formAgencia)
      })
      if (res.ok) {
        toast.success('Agência criada com sucesso')
        setModalAgenciaAberto(false)
        setFormAgencia({
          nome_fantasia: '', slug_dominio: '', site_url: '', documento_responsavel: '', cor_primaria: '#25D366',
          dono: { nome: '', email: '', senha: '' }
        })
        carregarAgencias()
      } else {
        const data = await res.json()
        toast.error(data.mensagem || 'Erro ao criar agência')
      }
    } catch (err) {
      toast.error('Erro de conexão')
    } finally {
      setSalvandoAgencia(false)
    }
  }

  const clientesFiltrados = clientes.filter(c => 
    c.nome.toLowerCase().includes(busca.toLowerCase()) || 
    c.email.toLowerCase().includes(busca.toLowerCase())
  )

  const formatarData = (data?: string | null) => {
    if (!data) return ''
    // Corrige data para input date (YYYY-MM-DD)
    if (data.includes('T')) return data.split('T')[0]
    return data
  }

  const formatarDataExibicao = (data?: string) => {
    if (!data) return '-'
    return new Date(data).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })
  }

  const getStatusPlano = (cliente: Cliente) => {
    if (cliente.role === 'admin') return { label: 'Admin', color: 'bg-indigo-100 text-indigo-700' }
    
    const hoje = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }))
    let expDate = null
    
    if (cliente.trial_expires_at) {
      expDate = new Date(cliente.trial_expires_at)
    } else if (cliente.plano === 'pro' && cliente.plano_expiracao) {
      expDate = new Date(cliente.plano_expiracao)
    }
    
    if (expDate && expDate < hoje) return { label: 'Expirado', color: 'bg-red-100 text-red-700' }
    if (cliente.plano === 'pro') return { label: 'PRO', color: 'bg-emerald-100 text-emerald-700' }
    if (cliente.trial_expires_at && expDate && expDate > hoje) return { label: 'Trial', color: 'bg-amber-100 text-amber-700' }
    
    return { label: 'Free', color: 'bg-gray-100 text-gray-600' }
  }

  const getDataExpiracao = (cliente: Cliente) => {
    if (cliente.plano === 'trial' && cliente.trial_expires_at) {
      return cliente.trial_expires_at
    }
    if (cliente.plano === 'pro' && cliente.plano_expiracao) {
      return cliente.plano_expiracao
    }
    return null
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      {/* Diálogo de Edição (Modal de Ações) */}
      {editando && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
          <Card className="w-full max-w-md border-none shadow-2xl animate-in zoom-in-95 duration-200">
            <CardHeader className="border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl">Gerenciar Cliente</CardTitle>
                  <CardDescription>{editando.nome}</CardDescription>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setEditando(null)}>×</Button>
              </div>
            </CardHeader>
            <form onSubmit={handleSalvarAlteracoes}>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Nível de Acesso</label>
                  <select 
                    value={editando.role}
                    onChange={e => setEditando({...editando, role: e.target.value})}
                    className="w-full h-10 px-3 rounded-xl border border-gray-200 bg-white text-sm focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="user">Usuário Comum</option>
                    <option value="admin">Administrador</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Plano</label>
                    <select 
                      value={editando.plano}
                      onChange={e => setEditando({...editando, plano: e.target.value})}
                      className="w-full h-10 px-3 rounded-xl border border-gray-200 bg-white text-sm focus:ring-2 focus:ring-brand-500"
                    >
                      <option value="trial">Trial</option>
                      <option value="pro">Pro</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                      {editando.plano === 'trial' ? 'Expiração Trial' : 'Expiração PRO'}
                    </label>
                    <Input 
                      type="date"
                      value={formatarData(editando.plano === 'trial' ? editando.trial_expires_at : editando.plano_expiracao)}
                      onChange={e => {
                        const novaData = e.target.value + 'T23:59:59Z'
                        if (editando.plano === 'trial') {
                          setEditando({...editando, trial_expires_at: novaData})
                        } else {
                          setEditando({...editando, plano_expiracao: novaData})
                        }
                      }}
                    />
                  </div>
                </div>
                
                <div className="pt-4 mt-4 border-t border-gray-100">
                   <Button 
                    type="button" 
                    variant="ghost" 
                    className="w-full text-red-500 hover:bg-red-50 hover:text-red-700 gap-2"
                    onClick={() => handleExcluirCliente(editando.id)}
                   >
                    Excluir Conta Permanentemente
                   </Button>
                </div>
              </CardContent>
              <CardFooter className="bg-gray-50/50 flex justify-end gap-3 border-t border-gray-100 py-4">
                <Button variant="ghost" type="button" onClick={() => setEditando(null)}>Cancelar</Button>
                <Button type="submit" disabled={salvando} className="gap-2">
                  {salvando ? 'Salvando...' : 'Salvar Alterações'}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestão do Sistema</h1>
          <p className="text-gray-500">Controle de clientes, planos e métricas operacionais.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl border border-indigo-100">
          <ShieldCheck className="h-5 w-5" />
          <span className="font-semibold text-sm">Acesso Administrativo</span>
        </div>
      </div>

      {/* Switch de Abas */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-2xl w-fit overflow-x-auto max-w-full">
        <button 
          onClick={() => setAbaAtiva('usuarios')}
          className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${(abaAtiva || 'usuarios') === 'usuarios' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Usuários
        </button>
        <button 
          onClick={() => setAbaAtiva('agencias')}
          className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${abaAtiva === 'agencias' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Agências
        </button>
        <button 
          onClick={() => setAbaAtiva('config')}
          className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${abaAtiva === 'config' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Configurações
        </button>
      </div>

      {/* Só mostra conteúdo quando abaAtiva for definida */}
      {abaAtiva === 'usuarios' && ( <>
      {/* Cards de Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 uppercase tracking-wider">Total de Clientes</CardTitle>
            <Users className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metricas.total}</div>
            <p className="text-xs text-gray-400 mt-1">Usuários registrados no total</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 uppercase tracking-wider">Assinantes PRO</CardTitle>
            <Zap className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metricas.pros}</div>
            <p className="text-xs text-gray-400 mt-1">{((metricas.pros/metricas.total)*100 || 0).toFixed(1)}% de conversão</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 uppercase tracking-wider">Período Trial</CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metricas.trials}</div>
            <p className="text-xs text-gray-400 mt-1">Utilizando trial de 14 dias</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 uppercase tracking-wider">Domínios Registrados</CardTitle>
            <ExternalLink className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-indigo-700">{metricas.dominios}</div>
            <p className="text-xs text-gray-400 mt-1">Total na infraestrutura Vercel</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabela de Usuários */}
      <Card className="border-none shadow-sm">
        <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100">
          <div>
            <CardTitle className="text-lg">Usuários Detalhados</CardTitle>
            <CardDescription>Gerencie datas de contratação e expiração por usuário.</CardDescription>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input 
              value={busca}
              onChange={e => setBusca(e.target.value)}
              placeholder="Buscar por nome ou email..." 
              className="pl-10"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50/50 text-gray-400 text-[10px] uppercase font-bold tracking-wider">
                <tr>
                  <th className="px-6 py-4">Cliente</th>
                  <th className="px-6 py-4">Criação</th>
                  <th className="px-6 py-4">Plano</th>
                  <th className="px-6 py-4">Expiração</th>
                  <th className="px-6 py-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-32 mb-1"></div><div className="h-3 bg-gray-50 rounded w-48"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-20"></div></td>
                      <td className="px-6 py-4"><div className="h-6 bg-gray-100 rounded-full w-24"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-20"></div></td>
                      <td className="px-6 py-4 text-right"><div className="h-8 bg-gray-100 rounded aspect-square ml-auto"></div></td>
                    </tr>
                  ))
                ) : clientesFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                      Nenhum cliente encontrado com estes filtros.
                    </td>
                  </tr>
                ) : (
                  clientesFiltrados.map((cliente) => {
                    const status = getStatusPlano(cliente)
                    return (
                      <tr key={cliente.id} className="hover:bg-gray-50/50 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-gray-900">{cliente.nome}</div>
                          <div className="text-xs text-gray-500">{cliente.email}</div>
                          {cliente.telefone && (
                            <div className="text-[10px] text-brand-600 mt-1 flex items-center gap-1">
                              <ExternalLink className="h-3 w-3" />
                              {cliente.telefone}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {formatarDataExibicao(cliente.data_criacao)}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${status.color}`}>
                            {status.label}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm font-medium">
                          {getDataExpiracao(cliente) ? (
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-gray-400" />
                              {formatarDataExibicao(getDataExpiracao(cliente)!)}
                            </div>
                          ) : '-'}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Button 
                            variant="secondary" 
                            size="sm" 
                            className="gap-2 text-xs font-bold rounded-lg group-hover:bg-brand-50 group-hover:text-brand-700 opacity-60 group-hover:opacity-100 transition-all"
                            onClick={() => setEditando(cliente)}
                          >
                            <Settings className="h-3.5 w-3.5" />
                            Gerenciar
                          </Button>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      
      {/* Rodapé informativo */}
      <div className="bg-brand-50 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 border border-brand-100">
        <div className="flex gap-4">
           <div className="h-12 w-12 flex-shrink-0 flex items-center justify-center rounded-2xl bg-brand-500 text-white shadow-lg shadow-brand-200">
            <Zap className="h-6 w-6 fill-current" />
          </div>
          <div>
             <h3 className="font-bold text-gray-900">Precisa de relatórios avançados?</h3>
             <p className="text-sm text-gray-600">O painel de estatísticas globais mostra o desempenho de todos os links do sistema.</p>
          </div>
        </div>
        <Link href="/dashboard/estatisticas">
          <Button className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl gap-2 font-bold px-6">
            Ver Estatísticas Globais
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
      </>
      )}

      {/* Aba Agências */}
      {abaAtiva === 'agencias' && (
        <div className="space-y-6">
          <Card className="border-none shadow-sm">
            <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100">
              <div>
                <CardTitle className="text-lg">Agências Cadastradas</CardTitle>
                <CardDescription>Visualize e gerencie os parceiros SaaS (White Label).</CardDescription>
              </div>
              <div className="flex gap-3 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input 
                    value={buscaAgencia}
                    onChange={e => setBuscaAgencia(e.target.value)}
                    placeholder="Buscar agência..." 
                    className="pl-10"
                  />
                </div>
                <Button onClick={() => setModalAgenciaAberto(true)} className="gap-2 shrink-0">
                  <Plus className="h-4 w-4" /> Nova Agência
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50/50 text-gray-400 text-[10px] uppercase font-bold tracking-wider">
                    <tr>
                      <th className="px-6 py-4">Nome Fantasia</th>
                      <th className="px-6 py-4">Domínio (Acesso)</th>
                      <th className="px-6 py-4">CNPJ / Site</th>
                      <th className="px-6 py-4">Qtd. Clientes</th>
                      <th className="px-6 py-4">Criação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {loadingAgencias ? (
                      Array.from({ length: 3 }).map((_, i) => (
                         <tr key={i} className="animate-pulse">
                          <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-32"></div></td>
                          <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-24"></div></td>
                          <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-24"></div></td>
                          <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-10"></div></td>
                          <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-20"></div></td>
                        </tr>
                      ))
                    ) : agencias.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                          Nenhuma agência encontrada.
                        </td>
                      </tr>
                    ) : (
                      agencias.filter(a => a.nome_fantasia?.toLowerCase().includes(buscaAgencia.toLowerCase())).map((ag) => (
                        <tr key={ag.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-semibold text-gray-900 flex items-center gap-2">
                              <Building2 className="h-4 w-4 text-brand-500" />
                              {ag.nome_fantasia}
                            </div>
                            {ag.usuarios?.[0] && (
                              <div className="text-xs text-gray-500 mt-1">
                                Dono: {ag.usuarios[0].email}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <span className="inline-flex px-2 py-1 bg-gray-100 text-gray-600 rounded-md text-xs font-mono">
                              {ag.slug_dominio || '-'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-xs">
                            <div className="text-gray-900">{ag.documento_responsavel || '-'}</div>
                            {ag.site_url && (
                              <a href={ag.site_url} target="_blank" className="text-brand-600 hover:underline">
                                {new URL(ag.site_url).hostname}
                              </a>
                            )}
                          </td>
                          <td className="px-6 py-4 text-sm font-bold text-gray-700">
                            {ag.clientes?.[0]?.count || 0}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {formatarDataExibicao(ag.data_criacao)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Modal Criar Agência */}
      {modalAgenciaAberto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm overflow-y-auto">
          <Card className="w-full max-w-2xl border-none shadow-2xl my-8">
            <CardHeader className="border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl">Nova Agência</CardTitle>
                  <CardDescription>Cadastre uma agência manualmente e seu administrador.</CardDescription>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setModalAgenciaAberto(false)}>×</Button>
              </div>
            </CardHeader>
            <form onSubmit={handleSalvarNovaAgencia}>
              <CardContent className="pt-6 space-y-6">
                
                {/* Dados da Agência */}
                <div>
                  <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-brand-500" /> 1. Dados da Agência
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input 
                      label="Nome Fantasia *" 
                      required
                      value={formAgencia.nome_fantasia}
                      onChange={e => setFormAgencia({...formAgencia, nome_fantasia: e.target.value})}
                    />
                    <Input 
                      label="CNPJ/CPF" 
                      value={formAgencia.documento_responsavel}
                      onChange={e => setFormAgencia({...formAgencia, documento_responsavel: e.target.value})}
                    />
                    <Input 
                      label="Domínio Personalizado (ex: intel.suaagencia.com)" 
                      value={formAgencia.slug_dominio}
                      onChange={e => setFormAgencia({...formAgencia, slug_dominio: e.target.value})}
                    />
                    <Input 
                      label="Site URL" 
                      type="url"
                      value={formAgencia.site_url}
                      onChange={e => setFormAgencia({...formAgencia, site_url: e.target.value})}
                    />
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-6">
                  <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Users className="h-4 w-4 text-indigo-500" /> 2. Conta do Dono da Agência (Opcional)
                  </h3>
                  <p className="text-xs text-gray-500 mb-4">
                    Se preenchido, criaremos um usuário Administrador PRO automaticamente atrelado a esta agência.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input 
                      label="Nome do Dono" 
                      value={formAgencia.dono.nome}
                      onChange={e => setFormAgencia({...formAgencia, dono: {...formAgencia.dono, nome: e.target.value}})}
                    />
                    <Input 
                      label="E-mail" 
                      type="email"
                      value={formAgencia.dono.email}
                      onChange={e => setFormAgencia({...formAgencia, dono: {...formAgencia.dono, email: e.target.value}})}
                    />
                    <Input 
                      label="Senha de Acesso" 
                      type="text"
                      placeholder="Mínimo 6 caracteres"
                      value={formAgencia.dono.senha}
                      onChange={e => setFormAgencia({...formAgencia, dono: {...formAgencia.dono, senha: e.target.value}})}
                    />
                  </div>
                </div>

              </CardContent>
              <CardFooter className="bg-gray-50/50 flex justify-end gap-3 border-t border-gray-100 py-4">
                <Button variant="ghost" type="button" onClick={() => setModalAgenciaAberto(false)}>Cancelar</Button>
                <Button type="submit" disabled={salvandoAgencia} className="gap-2">
                  {salvandoAgencia ? 'Criando...' : 'Criar Agência'}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      )}

      {/* Aba Configurações - Whitelist de Influenciadores */}
      {abaAtiva === 'config' && (
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Whitelist de Influenciadores</CardTitle>
            <CardDescription>
              E-mails de influenciadores que ganham acesso PRO gratuito por 365 dias ao se cadastrar.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 space-y-4">
              <h4 className="font-bold text-gray-900 flex items-center gap-2">
                <Users className="h-4 w-4 text-brand-600" />
                Registrar Novo Influenciador / Parceiro
              </h4>
              <p className="text-xs text-gray-500">
                Ao registrar por aqui, o sistema criará a conta automaticamente e enviará um e-mail de boas-vindas para que ele complete o cadastro.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Input
                  placeholder="Nome do Parceiro"
                  value={nomeInfluencer}
                  onChange={(e) => setNomeInfluencer(e.target.value)}
                />
                <Input
                  type="email"
                  placeholder="email@parceiro.com"
                  value={novoEmail}
                  onChange={(e) => setNovoEmail(e.target.value)}
                />
                <Input
                  placeholder="Origem (ex: Instagram)"
                  value={origemEmail}
                  onChange={(e) => setOrigemEmail(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-3">
                 <Button variant="secondary" onClick={adicionarEmail} loading={loadingWhitelist}>
                  Apenas Adicionar à Whitelist
                </Button>
                <Button onClick={registrarInfluencer} loading={loadingInfluencer} className="bg-brand-600 hover:bg-brand-700">
                  Registrar e Enviar E-mail
                </Button>
              </div>
            </div>

            <div className="pt-4">
              <h4 className="font-bold text-gray-900 mb-4">Lista de Whitelist Ativa</h4>

            {whitelist.length === 0 ? (
              <p className="text-center text-gray-400 py-8">Nenhum e-mail na whitelist ainda.</p>
            ) : (
              <div className="border rounded-xl overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 text-gray-400 text-xs uppercase font-bold">
                    <tr>
                      <th className="px-4 py-3">E-mail</th>
                      <th className="px-4 py-3">Origem</th>
                      <th className="px-4 py-3">Adicionado em</th>
                      <th className="px-4 py-3">Primeiro Login</th>
                      <th className="px-4 py-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {whitelist.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium text-gray-900">{item.email}</td>
                        <td className="px-4 py-3 text-gray-500">{item.origem || '-'}</td>
                        <td className="px-4 py-3 text-gray-400 text-sm">
                          {new Date(item.data_criacao).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })}
                        </td>
                        <td className="px-4 py-3">
                          {item.primeiro_login ? (
                            <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
                              {new Date(item.primeiro_login).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}
                            </span>
                          ) : (
                            <span className="text-[10px] text-gray-400 italic">Pendente</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:bg-red-50"
                            onClick={() => removerEmail(item.id)}
                          >
                            Remover
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
