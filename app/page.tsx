import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Button } from '@/components/ui/button'
import {
  TrendingUp, Link2, BarChart2, QrCode, MousePointerClick,
  CheckCircle, ArrowRight, MessageSquare, Globe, Instagram, Zap, Shield, Target, Clock
} from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'INTEL LEAD — Inteligência e Conversão para WhatsApp',
  description: 'Transforme cliques em dados lucrativos. Score de intenção, heatmap de vendas e rastreamento avançado para o seu funil de WhatsApp.',
}

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <main>
        {/* === HERO === */}
        <section className="relative overflow-hidden bg-white hero-gradient min-h-[95vh] flex items-center">
          {/* Elementos decorativos de fundo */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none overflow-hidden">
             <div className="absolute top-[10%] right-[10%] w-96 h-96 bg-brand-200/10 rounded-full blur-3xl animate-float"></div>
             <div className="absolute bottom-[20%] left-[5%] w-80 h-80 bg-blue-100/20 rounded-full blur-3xl animate-float delay-300"></div>
          </div>

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 md:py-32">
            <div className="text-center max-w-5xl mx-auto">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-4 py-1.5 text-sm font-bold text-brand-700 mb-8 animate-fade-in">
                <Zap className="h-4 w-4 text-brand-500 fill-current" />
                A Primeira Camada de Inteligência para Funis de WhatsApp
              </div>

              {/* Título */}
              <h1 className="text-5xl sm:text-7xl md:text-8xl font-black text-gray-900 mb-8 animate-slide-up leading-[0.95] tracking-tighter">
                Enxergue o <span className="text-brand-600">Invisível</span> <br/>
                no seu Funil.
              </h1>

              {/* Subtítulo */}
              <p className="text-xl md:text-2xl text-gray-500 mb-12 max-w-3xl mx-auto animate-slide-up delay-100 leading-relaxed font-medium">
                O IntelLead é o cérebro que identifica leads de alta intenção, revela seus melhores horários de venda e elimina o "abismo" entre o seu anúncio e a conversa no WhatsApp.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-5 justify-center items-center animate-slide-up delay-200">
                <Link href="/cadastro" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full sm:w-auto h-16 px-10 text-xl font-bold shadow-2xl shadow-brand-500/30 hover:scale-105 transition-all">
                    Começar teste gratuito
                    <ArrowRight className="h-6 w-6 ml-2" />
                  </Button>
                </Link>
                <Link href="#diferenciais" className="w-full sm:w-auto">
                  <Button variant="secondary" size="lg" className="w-full sm:w-auto h-16 px-10 text-xl border-2">
                    Ver Inteligência
                  </Button>
                </Link>
              </div>

              <div className="mt-12 flex items-center justify-center gap-8 text-sm text-gray-400 animate-fade-in delay-500 font-bold uppercase tracking-widest">
                <span className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-brand-500" /> Sem Cartão</span>
                <span className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-brand-500" /> 14 Dias Trial</span>
                <span className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-brand-500" /> Setup Instantâneo</span>
              </div>
            </div>
          </div>
        </section>

        {/* === O ABISMO DO CLIQUE === */}
        <section className="py-24 bg-gray-900 text-white overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
            <div className="grid grid-cols-12 h-full">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="border-r border-white h-full"></div>
              ))}
            </div>
          </div>
          
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <span className="text-brand-400 font-black uppercase tracking-widest text-sm mb-4 block">O Problema Real</span>
                <h2 className="text-4xl md:text-5xl font-black mb-8 leading-tight">
                  Pare de queimar dinheiro no <span className="text-red-500 italic">"Abismo do Clique"</span>
                </h2>
                <div className="space-y-6 text-gray-400 text-lg">
                  <p>
                    Hoje, você cria anúncios, as pessoas clicam, mas você não tem ideia de <strong>quem elas são</strong> até que mandem a primeira mensagem.
                  </p>
                  <p>
                    Muitos cliques são apenas curiosos, bots ou tráfego desqualificado que custam caro e tomam o tempo do seu time de vendas.
                  </p>
                  <p className="text-white font-bold">
                    O IntelLead resolve a cegueira de dados no início do seu funil.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                {[
                  { icon: <Target className="h-6 w-6" />, title: "Qualificação Zero", desc: "Você trata todos os leads iguais antes de falar com eles." },
                  { icon: <TrendingUp className="h-6 w-6" />, title: "ROI Cego", desc: "Não sabe exatamente qual criativo gerou a venda final." },
                  { icon: <Clock className="h-6 w-6" />, title: "Equipe Ociosa", desc: "Seu time de vendas online quando não há tráfego quente." },
                  { icon: <Globe className="h-6 w-6" />, title: "Perda de Marca", desc: "Links genéricos (wa.me) que não passam autoridade." },
                ].map((item, i) => (
                  <div key={i} className="bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-sm">
                    <div className="h-12 w-12 bg-white/10 rounded-2xl flex items-center justify-center mb-4 text-brand-400">
                      {item.icon}
                    </div>
                    <h4 className="font-bold mb-2">{item.title}</h4>
                    <p className="text-sm text-gray-500">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* === INTELIGÊNCIA MÁXIMA === */}
        <section id="diferenciais" className="py-32 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-24">
               <h2 className="text-4xl md:text-6xl font-black text-gray-900 mb-8 tracking-tighter">
                 A Camada de <span className="text-brand-600">Data Intelligence</span> <br/>
                 que seu WhatsApp merece.
               </h2>
               <p className="text-xl text-gray-500 max-w-3xl mx-auto font-medium">
                 Não somos apenas um link. Somos a ferramenta que entrega os dados necessários para você escalar seu negócio de forma lucrativa.
               </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Card 1: Score */}
              <div className="group bg-gray-50 rounded-[2.5rem] p-10 border border-transparent hover:border-brand-200 transition-all duration-500 shadow-sm hover:shadow-2xl">
                 <div className="h-16 w-16 bg-brand-100 text-brand-600 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-brand-600 group-hover:text-white transition-all">
                    <TrendingUp className="h-8 w-8" />
                 </div>
                 <h3 className="text-2xl font-black text-gray-900 mb-4 uppercase tracking-tight">Intention Score</h3>
                 <p className="text-gray-600 leading-relaxed font-medium">
                    Nosso algoritmo proprietário analisa comportamento, dispositivo e contexto para dar uma nota de 0 a 100 para o lead. **Saiba quem é o comprador antes do "Oi".**
                 </p>
              </div>

              {/* Card 2: Heatmap */}
              <div className="group bg-gray-50 rounded-[2.5rem] p-10 border border-transparent hover:border-brand-200 transition-all duration-500 shadow-sm hover:shadow-2xl translate-y-0 md:translate-y-8">
                 <div className="h-16 w-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all">
                    <BarChart2 className="h-8 w-8" />
                 </div>
                 <h3 className="text-2xl font-black text-gray-900 mb-4 uppercase tracking-tight">Heatmap 24/7</h3>
                 <p className="text-gray-600 leading-relaxed font-medium">
                    Otimize seu time de vendas. Descubra os dias e horários exatos em que seu público está mais propenso a converter e direcione seus esforços no tráfego pago.
                 </p>
              </div>

              {/* Card 3: Segurança */}
              <div className="group bg-gray-50 rounded-[2.5rem] p-10 border border-transparent hover:border-brand-200 transition-all duration-500 shadow-sm hover:shadow-2xl">
                 <div className="h-16 w-16 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                    <Shield className="h-8 w-8" />
                 </div>
                 <h3 className="text-2xl font-black text-gray-900 mb-4 uppercase tracking-tight">Privacidade Hardened</h3>
                 <p className="text-gray-600 leading-relaxed font-medium">
                    Segurança de nível enterprise. Seus dados de leads e tokens de relatórios são protegidos por criptografia e isolamento total de banco de dados. Sua base é sagrada.
                 </p>
              </div>
            </div>
          </div>
        </section>

        {/* === PLANOS === */}
        <section id="planos" className="py-32 bg-brand-50/30 relative overflow-hidden">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center mb-20 animate-slide-up opacity-0 fill-mode-forwards">
              <h2 className="text-4xl md:text-6xl font-black text-gray-900 mb-6 tracking-tighter">Investimento Inteligente</h2>
              <p className="text-xl text-gray-500 max-w-2xl mx-auto font-medium">Todas as ferramentas de BI incluídas no seu plano. Escolha escalar.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* STARTER */}
              <div className="rounded-[3rem] border border-gray-200 bg-white p-10 relative shadow-lg transform hover:scale-[1.02] transition-all flex flex-col">
                <div className="mb-8 text-center">
                  <h3 className="text-3xl font-black text-gray-900 mb-2 uppercase">Starter</h3>
                  <p className="text-gray-500 font-semibold">Até 5 Clientes Gerenciados</p>
                </div>
                <div className="text-center mb-8">
                  <div className="text-5xl font-black text-gray-900 tracking-tighter">R$ 97<span className="text-xl font-bold text-gray-400">/mês</span></div>
                </div>
                <ul className="space-y-4 mb-8 flex-1">
                  {['Intention Score Ilimitado', 'Métricas de Origem Real', 'Heatmap de Vendas', 'Domínios Próprios', 'Relatórios p/ Clientes', 'Pixels CAPI'].map(f => (
                    <li key={f} className="flex items-center gap-3 text-gray-900">
                      <div className="h-5 w-5 rounded-full bg-brand-500/20 flex items-center justify-center flex-shrink-0">
                        <CheckCircle className="h-3 w-3 text-brand-600" />
                      </div>
                      <span className="font-bold text-sm leading-tight">{f}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/cadastro" className="block mt-auto">
                  <Button variant="outline" className="w-full h-14 text-lg font-black border-2 border-brand-500 text-brand-600 hover:bg-brand-50">
                    Começar Trial
                  </Button>
                </Link>
              </div>

              {/* PRO */}
              <div className="rounded-[3rem] border-4 border-brand-500 bg-white p-10 relative shadow-2xl shadow-brand-500/20 transform hover:scale-[1.05] transition-all flex flex-col z-10">
                <div className="absolute -top-5 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center rounded-full bg-brand-500 px-6 py-1.5 text-xs font-black uppercase tracking-widest text-white shadow-xl">
                    MAIS POPULAR
                  </span>
                </div>
                <div className="mb-8 text-center">
                  <h3 className="text-4xl font-black text-gray-900 mb-2 uppercase">Agência PRO</h3>
                  <p className="text-brand-600 font-bold">Até 20 Clientes Gerenciados</p>
                </div>
                <div className="text-center mb-8">
                  <div className="text-6xl font-black text-gray-900 tracking-tighter">R$ 197<span className="text-xl font-bold text-gray-400">/mês</span></div>
                </div>
                <ul className="space-y-4 mb-8 flex-1">
                  {['Intention Score Ilimitado', 'Métricas de Origem Real', 'Heatmap de Vendas', 'Domínios Próprios', 'Relatórios p/ Clientes', 'Pixels CAPI'].map(f => (
                    <li key={f} className="flex items-center gap-3 text-gray-900">
                      <div className="h-6 w-6 rounded-full bg-brand-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-brand-500/30">
                        <CheckCircle className="h-4 w-4 text-white" />
                      </div>
                      <span className="font-bold text-base leading-tight">{f}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/cadastro" className="block mt-auto">
                  <Button className="w-full h-16 text-xl font-black shadow-xl shadow-brand-500/30">
                    Começar Trial
                  </Button>
                </Link>
              </div>

              {/* SCALE */}
              <div className="rounded-[3rem] border border-gray-200 bg-white p-10 relative shadow-lg transform hover:scale-[1.02] transition-all flex flex-col">
                <div className="mb-8 text-center">
                  <h3 className="text-3xl font-black text-gray-900 mb-2 uppercase">Scale</h3>
                  <p className="text-gray-500 font-semibold">Até 50 Clientes Gerenciados</p>
                </div>
                <div className="text-center mb-8">
                  <div className="text-5xl font-black text-gray-900 tracking-tighter">R$ 497<span className="text-xl font-bold text-gray-400">/mês</span></div>
                </div>
                <ul className="space-y-4 mb-8 flex-1">
                  {['Intention Score Ilimitado', 'Métricas de Origem Real', 'Heatmap de Vendas', 'Domínios Próprios', 'Relatórios p/ Clientes', 'Pixels CAPI'].map(f => (
                    <li key={f} className="flex items-center gap-3 text-gray-900">
                      <div className="h-5 w-5 rounded-full bg-brand-500/20 flex items-center justify-center flex-shrink-0">
                        <CheckCircle className="h-3 w-3 text-brand-600" />
                      </div>
                      <span className="font-bold text-sm leading-tight">{f}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/cadastro" className="block mt-auto">
                  <Button variant="outline" className="w-full h-14 text-lg font-black border-2 border-brand-500 text-brand-600 hover:bg-brand-50">
                    Começar Trial
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* === CTA FINAL === */}
        <section className="py-32 bg-gray-900 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
             <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-brand-500 via-transparent to-transparent"></div>
          </div>
          <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center text-white">
            <h2 className="text-5xl md:text-7xl font-black mb-8 tracking-tighter leading-[0.95]">
              Pronto para dominar <br className="hidden md:block"/> seu tráfego?
            </h2>
            <p className="text-gray-400 text-xl md:text-2xl mb-16 leading-relaxed max-w-2xl mx-auto font-medium">
              Não perca mais nenhum lead qualificado por falta de dados. Tenha o IntelLead no seu projeto hoje mesmo.
            </p>
            <Link href="/cadastro">
              <Button variant="secondary" size="lg" className="h-20 px-12 text-2xl font-black shadow-2xl bg-white text-gray-900 hover:bg-brand-50 border-0">
                Iniciar Teste Grátis
                <ArrowRight className="h-6 w-6 ml-4" />
              </Button>
            </Link>
            <p className="mt-8 text-brand-400 text-sm font-black uppercase tracking-widest">
               Setup em menos de 2 minutos. Sem complicação.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
