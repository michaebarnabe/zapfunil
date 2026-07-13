import { Metadata } from 'next'
import { AgenciaSettingsForm } from './components/AgenciaSettingsForm'
import { obterSessao } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Minha Agência | Configurações White Label',
}

export default async function AgenciaPage() {
  const sessao = await obterSessao()

  if (!sessao || !sessao.agencia_id) {
    return (
      <div className="p-6 text-center">
        <h1>Acesso negado</h1>
        <p>Apenas donos de agência podem acessar essa página.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Configurações da Agência</h1>
        <p className="text-gray-500 mt-1">Personalize o painel e os relatórios com a sua marca (White Label).</p>
      </div>

      <AgenciaSettingsForm />
    </div>
  )
}
