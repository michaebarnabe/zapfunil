import { redirect } from 'next/navigation'
import { obterSessao, isTrialValido } from '@/lib/auth'
import { DashboardShell } from '@/components/dashboard/DashboardShell'
import { SupportChat } from '@/components/chat/SupportChat'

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
    <DashboardShell usuarioNome={sessao.nome} usuarioPlano={planLabel}>
      {children}
      <SupportChat />
    </DashboardShell>
  )
}