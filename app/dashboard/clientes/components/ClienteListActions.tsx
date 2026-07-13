'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'

export function ClienteListActions({ reachedLimit }: { reachedLimit: boolean }) {
  const [isOpen, setIsOpen] = useState(false)
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [slugDominio, setSlugDominio] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleCreate = async () => {
    if (!nome.trim()) return toast.error('Preencha o nome do cliente')
    
    setIsLoading(true)
    try {
      const res = await fetch('/api/clientes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, email, slug_dominio: slugDominio }),
      })
      const data = await res.json()
      
      if (!res.ok) throw new Error(data.error || 'Erro ao criar cliente')
      
      toast.success('Cliente criado com sucesso!')
      setIsOpen(false)
      window.location.reload() // Recarrega a página para atualizar a lista
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Button 
        onClick={() => {
          if (reachedLimit) {
            toast.error('Limite de clientes atingido para o seu plano atual.')
          } else {
            setIsOpen(true)
          }
        }}
        className="bg-primary hover:bg-primary/90 text-white"
      >
        <Plus className="h-4 w-4" />
        Novo cliente
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-fade-in px-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Novo Cliente</h2>
              <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-gray-600">×</button>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Nome da Empresa ou Cliente</label>
                  <input
                    type="text"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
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
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                    placeholder="contato@cliente.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Domínio Próprio (Opcional)</label>
                  <input
                    type="text"
                    value={slugDominio}
                    onChange={(e) => setSlugDominio(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                    placeholder="meucliente.com.br"
                  />
                  <p className="text-xs text-gray-400 mt-1">Deixe em branco para usar o domínio da sua agência.</p>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-end gap-3">
                <Button variant="secondary" onClick={() => setIsOpen(false)}>Cancelar</Button>
                <Button 
                  onClick={handleCreate} 
                  disabled={isLoading}
                  className="bg-primary hover:bg-primary/90 text-white"
                >
                  {isLoading ? 'Criando...' : 'Adicionar Cliente'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
