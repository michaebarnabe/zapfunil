import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Button } from '@/components/ui/button'
import {
  TrendingUp, BarChart2, CheckCircle, ArrowRight, Shield, Target, Clock, Zap, Brain, Repeat
} from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'INTEL LEAD — O Micro CRM Definitivo para WhatsApp',
  description: 'Transforme cliques em dados lucrativos. Insights por IA, score de intenção e rastreamento avançado para escalar seu funil de WhatsApp.',
}

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-white font-sans text-gray-900 selection:bg-brand-500/30">
      <Navbar />

      <main>
        {/* === HERO === */}
        <section className="relative overflow-hidden pt-32 pb-20 lg:pt-48 lg:pb-32 flex flex-col items-center justify-center min-h-[90vh]">
          {/* Fundo minimalista Apple-style */}
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-50 via-white to-white"></div>
          
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            {/* Badge Constante Atualização */}
            <div className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50/80 backdrop-blur-sm px-4 py-1.5 text-sm font-semibold text-gray-600 mb-8 animate-fade-in shadow-sm">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-brand-500"></span>
              </span>
              Nova Atualização: IA para Insights de ROI
            </div>

            <h1 className="font-display text-5xl sm:text-7xl lg:text-8xl font-bold tracking-tight text-gray-900 mb-8 animate-slide-up leading-[1.05]">
              O cérebro por trás das <br className="hidden md:block"/>
              suas <span className="text-brand-600 bg-brand-50 px-2 rounded-xl">vendas no WhatsApp.</span>
            </h1>

            <p className="text-lg md:text-2xl text-gray-500 mb-10 max-w-3xl mx-auto animate-slide-up delay-100 font-medium leading-relaxed">
              O IntelLead é o Micro CRM B2B2B criado para <strong className="text-gray-900">Agências de Marketing Digital</strong> que levam tráfego pago para o WhatsApp. Qualifique leads pelo Score de Intenção, descubra a origem de cada clique e receba Insights de Inteligência Artificial para escalar suas campanhas com precisão.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-slide-up delay-200 w-full px-4 sm:px-0">
              <Link href="/cadastro" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto h-16 px-10 text-lg font-bold rounded-2xl shadow-xl shadow-brand-500/20 hover:scale-[1.02] transition-all bg-brand-600 hover:bg-brand-700 text-white">
                  Começar Teste de 14 Dias Grátis
                </Button>
              </Link>
              <Link href="#features" className="w-full sm:w-auto">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto h-16 px-10 text-lg font-semibold rounded-2xl border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-gray-900">
                  Ver como a IA funciona
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* === O ABISMO DO CLIQUE (Didático) === */}
        <section className="py-24 bg-gray-50 border-y border-gray-100">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <span className="text-brand-600 font-bold uppercase tracking-widest text-sm mb-4 block">O Problema Real</span>
                <h2 className="font-display text-4xl md:text-5xl font-bold mb-6 tracking-tight text-gray-900">
                  Pare de jogar dinheiro no <span className="text-gray-400 italic font-medium line-through">"abismo do wa.me"</span>
                </h2>
                <div className="space-y-6 text-gray-600 text-lg leading-relaxed">
                  <p>
                    Quando você manda tráfego direto para o WhatsApp usando links comuns, você perde <strong className="text-gray-900">todos os dados da jornada</strong> do lead. Você não sabe de onde ele veio, qual anúncio converteu ou se ele tem real intenção de compra.
                  </p>
                  <p>
                    O IntelLead intercepta o clique em milissegundos na Edge Network (zero delay). Nós capturamos a geolocalização, cruzamos o histórico e entregamos o lead com um <strong className="text-gray-900">Score de Intenção</strong> pronto no seu CRM.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[
                  { icon: <Target className="h-6 w-6" />, title: "Qualificação Zero", desc: "Tratar curiosos e compradores da mesma forma drena sua equipe." },
                  { icon: <TrendingUp className="h-6 w-6" />, title: "ROI Invisível", desc: "Como escalar um anúncio se você não sabe qual deles gerou a venda?" },
                  { icon: <Clock className="h-6 w-6" />, title: "Tempo Perdido", desc: "Equipe comercial frustrada atendendo leads sem intenção." },
                  { icon: <Shield className="h-6 w-6" />, title: "Privacidade", desc: "100% aderente sem uso de APIs não-oficiais arriscadas." },
                ].map((item, i) => (
                  <div key={i} className="bg-white border border-gray-100 p-8 rounded-3xl shadow-sm hover:shadow-md transition-shadow">
                    <div className="h-12 w-12 bg-gray-50 rounded-2xl flex items-center justify-center mb-4 text-brand-600 border border-gray-100">
                      {item.icon}
                    </div>
                    <h4 className="font-bold text-gray-900 mb-2">{item.title}</h4>
                    <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* === BENTO GRID DE FEATURES === */}
        <section id="features" className="py-32 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-20">
               <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 tracking-tight">
                 Engenharia projetada para <br/>
                 <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-green-400">alta conversão.</span>
               </h2>
               <p className="text-xl text-gray-500 max-w-2xl mx-auto font-medium">
                 Uma suíte de ferramentas de nível Enterprise que mantém suas agências e clientes sempre um passo à frente.
               </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[24rem]">
              
              {/* Feature 1: IA Insights (Destaque Largo) */}
              <div className="md:col-span-2 bg-gray-50 rounded-[2rem] p-10 border border-gray-100 relative overflow-hidden group hover:bg-gray-100 transition-colors">
                 <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Brain className="h-48 w-48 text-brand-600" />
                 </div>
                 <div className="relative z-10 h-full flex flex-col justify-between">
                   <div className="h-16 w-16 bg-white shadow-sm border border-gray-100 text-brand-600 rounded-2xl flex items-center justify-center mb-6">
                      <Brain className="h-8 w-8" />
                   </div>
                   <div>
                     <h3 className="font-display text-3xl font-bold text-gray-900 mb-3 tracking-tight">Insights Gerados por IA</h3>
                     <p className="text-gray-600 text-lg leading-relaxed max-w-md">
                         Nossa Inteligência Artificial analisa milhares de cliques e cruzamentos de dados para te dizer **exatamente o que fazer**. Descubra tendências ocultas de ROI, horários de pico e falhas de retenção sem precisar ser um cientista de dados.
                     </p>
                   </div>
                 </div>
              </div>

              {/* Feature 2: Intention Score */}
              <div className="bg-white rounded-[2rem] p-10 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col justify-between relative overflow-hidden group">
                 <div className="absolute inset-0 bg-gradient-to-br from-transparent to-brand-50/50 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                 <div className="relative z-10">
                   <div className="h-14 w-14 bg-brand-50 text-brand-600 rounded-2xl flex items-center justify-center mb-6">
                      <TrendingUp className="h-7 w-7" />
                   </div>
                   <h3 className="font-display text-2xl font-bold text-gray-900 mb-3 tracking-tight">Intention Score</h3>
                   <p className="text-gray-600 leading-relaxed">
                       Atribuímos uma nota de 0 a 100 ao lead baseada na jornada de repetição e comportamento. Saiba se o contato é <strong className="text-gray-900">Frio, Curioso ou Quente</strong>.
                   </p>
                 </div>
              </div>

              {/* Feature 3: Micro CRM B2B2B */}
              <div className="bg-gray-900 text-white rounded-[2rem] p-10 border border-gray-800 shadow-2xl flex flex-col justify-between relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                 <div className="relative z-10">
                   <div className="h-14 w-14 bg-gray-800 text-white rounded-2xl flex items-center justify-center mb-6 border border-gray-700">
                      <BarChart2 className="h-7 w-7" />
                   </div>
                   <h3 className="font-display text-2xl font-bold mb-3 tracking-tight">Micro CRM Nativo</h3>
                   <p className="text-gray-400 leading-relaxed">
                       Esqueça planilhas. Oferecemos um painel de visualização cronológica por cliente (White-label), revelando a exata timeline de ações que o lead tomou.
                   </p>
                 </div>
              </div>

              {/* Feature 4: Atualizações (Largo) */}
              <div className="md:col-span-2 bg-gray-50 rounded-[2rem] p-10 border border-gray-100 flex flex-col justify-between relative overflow-hidden group hover:bg-white hover:border-gray-200 transition-all">
                 <div className="relative z-10">
                   <div className="flex items-center gap-4 mb-6">
                     <div className="h-14 w-14 bg-white shadow-sm border border-gray-100 text-blue-600 rounded-2xl flex items-center justify-center">
                        <Repeat className="h-7 w-7" />
                     </div>
                     <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-bold tracking-wide uppercase">Roadmap Ativo</span>
                   </div>
                   <h3 className="font-display text-3xl font-bold text-gray-900 mb-3 tracking-tight">Constante Evolução</h3>
                   <p className="text-gray-600 text-lg leading-relaxed max-w-xl">
                       A ferramenta que se atualiza com o mercado. Novas features como Webhooks para automação e Rotação de Vendedores (Split test) são constantemente adicionadas, garantindo que você nunca fique para trás.
                   </p>
                 </div>
              </div>

            </div>
          </div>
        </section>

        {/* === PLANOS === */}
        <section id="planos" className="py-32 bg-gray-50 border-t border-gray-200">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-20">
              <h2 className="font-display text-4xl md:text-5xl font-bold text-gray-900 mb-4 tracking-tight">Investimento Transparente</h2>
              <p className="text-xl text-gray-500 max-w-2xl mx-auto font-medium">
                 Preços que acompanham o crescimento da sua operação B2B. <br/> Comece grátis por 14 dias.
               </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {/* STARTER */}
              <div className="rounded-[2rem] border border-gray-200 bg-white p-8 hover:shadow-xl transition-shadow flex flex-col">
                <div className="mb-6">
                  <h3 className="text-2xl font-display font-bold text-gray-900 mb-1">Starter</h3>
                  <p className="text-gray-500 text-sm">Perfeito para começar</p>
                </div>
                <div className="mb-8">
                 <div className="text-4xl font-bold text-gray-900 tracking-tight">
                   R$ 97<span className="text-lg text-gray-400 font-medium">/mês</span>
                 </div>
               </div>
                <ul className="space-y-3 mb-8 flex-1">
                  {['Até 5 Clientes Gerenciados', 'Micro CRM Completo', 'Intention Score', 'Integração CAPI'].map(f => (
                    <li key={f} className="flex items-center gap-3 text-gray-600">
                      <CheckCircle className="h-5 w-5 text-brand-500 shrink-0" />
                      <span className="text-sm font-medium">{f}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/cadastro" className="block mt-auto">
                  <Button variant="secondary" className="w-full h-12 rounded-xl font-bold border-gray-200 hover:bg-gray-50">
                    Começar Trial
                  </Button>
                </Link>
              </div>

              {/* PRO */}
              <div className="rounded-[2rem] border-2 border-brand-500 bg-white p-8 shadow-2xl shadow-brand-500/10 flex flex-col relative scale-100 md:scale-105 z-10">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-brand-500 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
                    Agência Pro
                  </span>
                </div>
                <div className="mb-6 mt-2">
                  <h3 className="text-2xl font-display font-bold text-gray-900 mb-1">Scale</h3>
                  <p className="text-brand-600 text-sm font-semibold">O poder da Inteligência</p>
                </div>
                <div className="mb-8">
                  <div className="text-5xl font-bold text-gray-900 tracking-tight">R$ 197<span className="text-lg text-gray-400 font-medium">/mês</span></div>
                </div>
                <ul className="space-y-3 mb-8 flex-1">
                  {['Até 20 Clientes Gerenciados', 'Insights por Inteligência Artificial', 'Domínios White-label', 'Atualizações Prioritárias', 'Micro CRM Completo', 'Integração CAPI'].map(f => (
                    <li key={f} className="flex items-center gap-3 text-gray-900">
                      <CheckCircle className="h-5 w-5 text-brand-500 shrink-0" />
                      <span className="text-sm font-semibold">{f}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/cadastro" className="block mt-auto">
                  <Button className="w-full h-14 rounded-xl font-bold bg-brand-600 hover:bg-brand-700 text-white text-lg">
                    Começar Trial Grátis
                  </Button>
                </Link>
              </div>

              {/* ENTERPRISE */}
              <div className="rounded-[2rem] border border-gray-200 bg-white p-8 hover:shadow-xl transition-shadow flex flex-col">
                <div className="mb-6">
                  <h3 className="text-2xl font-display font-bold text-gray-900 mb-1">Enterprise</h3>
                  <p className="text-gray-500 text-sm">Volume massivo</p>
                </div>
                <div className="mb-8">
                  <div className="text-4xl font-bold text-gray-900 tracking-tight">R$ 497<span className="text-lg text-gray-400 font-medium">/mês</span></div>
                </div>
                <ul className="space-y-3 mb-8 flex-1">
                  {['Até 50 Clientes Gerenciados', 'Tudo do plano PRO', 'Suporte VIP Integrado'].map(f => (
                    <li key={f} className="flex items-center gap-3 text-gray-600">
                      <CheckCircle className="h-5 w-5 text-gray-400 shrink-0" />
                      <span className="text-sm font-medium">{f}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/cadastro" className="block mt-auto">
                  <Button variant="secondary" className="w-full h-12 rounded-xl font-bold border-gray-200 hover:bg-gray-50">
                    Falar com Vendas
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* === CTA FINAL === */}
        <section className="py-24 bg-brand-600 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-20 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjIiIGZpbGw9IiNmZmYiLz48L3N2Zz4=')] bg-[length:24px_24px]"></div>
          <div className="relative mx-auto max-w-4xl px-4 text-center">
            <h2 className="font-display text-4xl md:text-6xl font-bold mb-6 tracking-tight">
              A inteligência artificial que faltava nas suas conversões.
            </h2>
            <p className="text-brand-100 text-xl md:text-2xl mb-12 font-medium">
              Agências perdem milhares de reais toda semana enviando leads sem dados para o WhatsApp. Seja a solução.
            </p>
            <Link href="/cadastro">
              <Button size="lg" className="h-16 px-12 text-xl font-bold rounded-2xl bg-white text-brand-700 hover:bg-gray-50 hover:scale-105 transition-all shadow-xl shadow-brand-900/20">
                Iniciar Trial - Setup Instantâneo
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
