'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { verificarSenhaRelatorio } from './actions'

export default function PasswordForm({ reportId }: { reportId: string }) {
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmeter = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!senha) return setErro('Digite a senha para acessar')
    
    setLoading(true)
    setErro('')
    
    const { success, error } = await verificarSenhaRelatorio(reportId, senha)
    
    if (success) {
      window.location.reload() // Recarrega para o componente servidor liberar acesso
    } else {
      setErro(error || 'Senha incorreta')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmeter} className="space-y-4">
      <div>
        <input
          type="password"
          placeholder="Digite a senha do relatório"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          className="w-full px-4 py-3 border border-gray-200 rounded-lg text-center font-medium tracking-widest focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
        />
        {erro && <p className="text-red-500 text-sm mt-2 font-medium">{erro}</p>}
      </div>
      <Button 
        type="submit" 
        disabled={loading}
        className="w-full bg-primary hover:bg-primary/90 text-white py-6"
      >
        {loading ? 'Verificando...' : 'Acessar Relatório'}
      </Button>
    </form>
  )
}
