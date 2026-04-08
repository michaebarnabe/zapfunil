import { redirect } from 'next/navigation'
import { obterSessao } from '@/lib/auth'
import { DashboardShell } from '@/components/dashboard/DashboardShell'

export default async function GestaoLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const sessao = await obterSessao()
  
  // Proteção de rota além do middleware por redundância
  if (!sessao) {
    redirect('/login')
  }

  if (sessao.role !== 'admin') {
    redirect('/dashboard')
  }

  return (
    <DashboardShell usuarioNome={sessao.nome} usuarioPlano="ADMIN">
      {children}
    </DashboardShell>
  )
}
