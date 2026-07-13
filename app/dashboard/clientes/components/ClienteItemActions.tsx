'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Edit, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

export function ClienteItemActions({ cliente }: { cliente: any }) {
  const router = useRouter()
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  
  const [nome, setNome] = useState(cliente.nome)
  const [email, setEmail] = useState(cliente.email || '')
  const [slugDominio, setSlugDominio] = useState(cliente.slug_dominio || '')
  const [status, setStatus] = useState(cliente.status || 'ativo')
  const [isLoading, setIsLoading] = useState(false)

  const handleEdit = async () => {
    if (!nome.trim()) return toast.error('Preencha o nome do cliente')
    
    setIsLoading(true)
    try {
      const res = await fetch(`/api/clientes/${cliente.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, email, slug_dominio: slugDominio, status }),
      })
      const data = await res.json()
      
      if (!res.ok) throw new Error(data.error || 'Erro ao editar cliente')
      
      toast.success('Cliente atualizado com sucesso!')
      setIsEditOpen(false)
      router.refresh()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async () => {
    setIsLoading(true)
    try {
      const res = await fetch(`/api/clientes/${cliente.id}`, {
        method: 'DELETE',
      })
      const data = await res.json()
      
      if (!res.ok) throw new Error(data.error || 'Erro ao excluir cliente')
      
      toast.success('Cliente excluído com sucesso!')
      setIsDeleteOpen(false)
      router.refresh()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <Button size="sm" variant="ghost" onClick={() => setIsEditOpen(true)} className="h-8 w-8 p-0 text-gray-500 hover:text-primary">
          <Edit className="h-4 w-4" />
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setIsDeleteOpen(true)} className="h-8 w-8 p-0 text-gray-500 hover:text-red-600">
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-fade-in px-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden text-left">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Editar Cliente</h2>
              <button onClick={() => setIsEditOpen(false)} className="text-gray-400 hover:text-gray-600">×</button>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Nome da Empresa ou Cliente</label>
                  <input
                    type="text"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm"
                    placeholder="Ex: Pizzaria do João"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">E-mail de Contato (Opcional)</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm"
                    placeholder="contato@cliente.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Domínio Próprio (Opcional)</label>
                  <input
                    type="text"
                    value={slugDominio}
                    onChange={(e) => setSlugDominio(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm"
                    placeholder="meucliente.com.br"
                  />
                  <p className="text-xs text-gray-400 mt-1">Deixe em branco para usar o domínio da sua agência.</p>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm"
                  >
                    <option value="ativo">Ativo</option>
                    <option value="inativo">Inativo</option>
                  </select>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-end gap-3">
                <Button variant="secondary" onClick={() => setIsEditOpen(false)}>Cancelar</Button>
                <Button 
                  onClick={handleEdit} 
                  disabled={isLoading}
                  className="bg-primary hover:bg-primary/90 text-white"
                >
                  {isLoading ? 'Salvando...' : 'Salvar Alterações'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isDeleteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-fade-in px-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden text-left">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-bold text-red-600">Excluir Cliente</h2>
              <button onClick={() => setIsDeleteOpen(false)} className="text-gray-400 hover:text-gray-600">×</button>
            </div>
            <div className="p-6">
              <p className="text-gray-700 text-sm mb-4">
                Tem certeza que deseja excluir o cliente <strong>{cliente.nome}</strong>?
              </p>
              <p className="text-red-600 text-xs font-bold bg-red-50 p-3 rounded-lg border border-red-100">
                Aviso: Todos os links, relatórios e leads associados a este cliente serão permanentemente excluídos. Esta ação não pode ser desfeita.
              </p>
              
              <div className="mt-8 flex items-center justify-end gap-3">
                <Button variant="secondary" onClick={() => setIsDeleteOpen(false)} disabled={isLoading}>Cancelar</Button>
                <Button 
                  onClick={handleDelete} 
                  disabled={isLoading}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  {isLoading ? 'Excluindo...' : 'Sim, Excluir Cliente'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
