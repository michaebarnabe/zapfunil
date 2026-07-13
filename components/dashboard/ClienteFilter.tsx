'use client'

import { useRouter, useSearchParams } from 'next/navigation'

interface Cliente {
  id: string
  nome: string
}

export function ClienteFilter({ clientes, defaultSelected }: { clientes: Cliente[], defaultSelected: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const params = new URLSearchParams(searchParams.toString())
    if (e.target.value) {
      params.set('cliente_id', e.target.value)
    } else {
      params.delete('cliente_id')
    }
    router.push(`/dashboard?${params.toString()}`)
  }

  return (
    <div className="relative">
      <select 
        className="appearance-none bg-white border border-gray-200 text-gray-700 py-2 pl-4 pr-10 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm font-medium shadow-sm cursor-pointer"
        defaultValue={defaultSelected}
        onChange={handleChange}
      >
        <option value="">Todos os Clientes</option>
        {clientes.map(c => (
          <option key={c.id} value={c.id}>{c.nome}</option>
        ))}
      </select>
    </div>
  )
}
