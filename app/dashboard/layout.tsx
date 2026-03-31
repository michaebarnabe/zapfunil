import { redirect } from 'next/navigation'
import { obterSessao, isTrialValido } from '@/lib/auth'
import { DashboardSidebar } from '@/components/dashboard/Sidebar'
import { DashboardHeader } from '@/components/dashboard/Header'
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const sessao = await obterSessao()
  if (!sessao) {
    redirect('/login')
  }
  const isTrial = isTrialValido(sessao?.trial_expires_at)
  const isPro = sessao?.plano === 'pro'
  const planLabel = isPro && sessao?.trial_expires_at === null ? 'PRO' : 'TRIAL'

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <DashboardSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardHeader usuarioNome={sessao.nome} usuarioPlano={planLabel} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  )
}