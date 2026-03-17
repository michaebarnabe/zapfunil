import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Button } from '@/components/ui/Button'
import {
  Zap, Link2, BarChart2, QrCode, MousePointerClick,
  CheckCircle, ArrowRight, MessageSquare, Globe, Instagram
} from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'ZapFunil — Links inteligentes de WhatsApp com rastreamento',
}

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <main>
        {/* === HERO === */}
        <section className="relative overflow-hidden bg-white hero-gradient min-h-[90vh] flex items-center">
          {/* Elementos decorativos de fundo */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none overflow-hidden">
             <div className="absolute top-[10%] right-[10%] w-64 h-64 bg-brand-200/20 rounded-full blur-3xl animate-float"></div>
             <div className="absolute bottom-[20%] left-[5%] w-72 h-72 bg-blue-100/30 rounded-full blur-3xl animate-float delay-300"></div>
          </div>

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 md:py-32">
            <div className="text-center max-w-4xl mx-auto">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-700 mb-8 animate-fade-in opacity-0 fill-mode-forwards">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-500 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500"></span>
                </span>
                Novo: Gestão completa de links e estatísticas de origem
              </div>

              {/* Título */}
              <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold text-gray-900 mb-8 animate-slide-up opacity-0 fill-mode-forwards leading-[1.1] tracking-tight">
                Transforme cliques em{' '}
                <span className="text-brand-500 relative inline-block">
                  vendas reais
                  <svg className="absolute -bottom-2 left-0 w-full animate-fade-in delay-500 opacity-0 fill-mode-forwards" viewBox="0 0 300 12" fill="none">
                    <path d="M0 10 Q150 0 300 10" stroke="#22c55e" strokeWidth="4" strokeLinecap="round" fill="none"/>
                  </svg>
                </span>
              </h1>

              {/* Subtítulo */}
              <p className="text-xl md:text-2xl text-gray-500 mb-10 max-w-3xl mx-auto animate-slide-up delay-100 opacity-0 fill-mode-forwards leading-relaxed">
                Crie links personalizados de WhatsApp com mensagens estratégicas, rastreie de onde vêm seus clientes (Instagram, Facebook, Google) e venda muito mais.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-slide-up delay-200 opacity-0 fill-mode-forwards">
                <Link href="/cadastro">
                  <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-lg shadow-xl shadow-brand-500/20 hover:scale-105 transition-transform">
                    Começar agora grátis
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                </Link>
                <Link href="#como-funciona">
                  <Button variant="ghost" size="lg" className="w-full sm:w-auto h-14 px-8 text-lg border border-transparent hover:border-gray-200">
                    Ver demonstração
                  </Button>
                </Link>
              </div>

              <div className="mt-8 flex items-center justify-center gap-6 text-xs text-gray-400 animate-fade-in delay-500 opacity-0 fill-mode-forwards">
                <span className="flex items-center gap-1.5"><CheckCircle className="h-4 w-4 text-brand-500" /> Grátis para sempre</span>
                <span className="flex items-center gap-1.5"><CheckCircle className="h-4 w-4 text-brand-500" /> Setup instantâneo</span>
                <span className="flex items-center gap-1.5"><CheckCircle className="h-4 w-4 text-brand-500" /> Sem cartão</span>
              </div>
            </div>

            {/* Preview do produto com efeito Flutuante */}
            <div className="mt-20 relative animate-slide-up delay-300 opacity-0 fill-mode-forwards">
              <div className="mx-auto max-w-4xl animate-float">
                <div className="rounded-2xl border border-gray-200 bg-white shadow-[0_32px_64px_-16px_rgba(0,0,0,0.12)] overflow-hidden">
                  {/* Barra do browser */}
                  <div className="flex items-center gap-2 px-6 py-4 bg-gray-50/50 border-b border-gray-200">
                    <div className="flex gap-2">
                      <div className="h-3.5 w-3.5 rounded-full bg-red-400/80"></div>
                      <div className="h-3.5 w-3.5 rounded-full bg-yellow-400/80"></div>
                      <div className="h-3.5 w-3.5 rounded-full bg-green-400/80"></div>
                    </div>
                    <div className="flex-1 text-center">
                      <div className="inline-flex items-center gap-2 rounded-lg bg-white border border-gray-200 px-4 py-1.5 text-xs text-gray-500 shadow-sm">
                        <span className="text-brand-500 font-bold">https://</span>
                        zapfunil.com/vendas-instagram
                      </div>
                    </div>
                  </div>
                  {/* Conteúdo da preview - Dashboard Mockup */}
                  <div className="p-8 md:p-12 bg-gradient-to-br from-white to-brand-50/20">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                       <div className="text-left space-y-4">
                          <div className="h-8 w-32 bg-brand-100 rounded-lg animate-pulse"></div>
                          <h3 className="text-2xl font-bold text-gray-900">Seu Dashboard de Vendas</h3>
                          <div className="space-y-2">
                             <div className="h-4 w-full bg-gray-100 rounded"></div>
                             <div className="h-4 w-2/3 bg-gray-100 rounded"></div>
                          </div>
                          <div className="flex gap-3">
                             <div className="h-10 w-24 bg-brand-500/10 rounded-xl border border-brand-500/20"></div>
                             <div className="h-10 w-24 bg-blue-500/10 rounded-xl border border-blue-500/20"></div>
                          </div>
                       </div>
                       <div className="relative">
                          <div className="bg-white rounded-2xl p-6 shadow-xl border border-gray-100 ring-4 ring-brand-500/5 items-center justify-center flex flex-col scale-110 md:scale-125 origin-center">
                             <div className="w-12 h-12 bg-[#25D366] rounded-xl flex items-center justify-center mb-3 shadow-lg shadow-green-500/20">
                               <MessageSquare className="h-6 w-6 text-white" />
                             </div>
                             <p className="text-[10px] text-gray-400 mb-1 uppercase tracking-tighter font-bold">QR CODE GERADO</p>
                             <div className="w-24 h-24 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center">
                                <QrCode className="h-12 w-12 text-gray-300" />
                             </div>
                          </div>
                       </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* === COMO FUNCIONA === */}
        <section id="como-funciona" className="py-24 bg-gray-50 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-1/3 h-full bg-brand-500/5 -skew-x-12 transform origin-right"></div>
          
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-20 animate-slide-up opacity-0 fill-mode-forwards">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 tracking-tight">
                Simples como um clique
              </h2>
              <p className="text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed">
                Em menos de 2 minutos você já tem seu link de WhatsApp profissional pronto para receber clientes.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              {[
                {
                  step: '01',
                  icon: <Link2 className="h-7 w-7 text-brand-500" />,
                  title: 'Defina seu link',
                  desc: 'Escolha um nome fácil como zapfunil.com/sualoja e configure a mensagem que o cliente enviará.',
                  delay: 'delay-100'
                },
                {
                  step: '02',
                  icon: <Globe className="h-7 w-7 text-brand-500" />,
                  title: 'Espalhe seu link',
                  desc: 'Bio do Instagram, botões no site, anúncios ou QR Codes em materiais impressos.',
                  delay: 'delay-200'
                },
                {
                  step: '03',
                  icon: <BarChart2 className="h-7 w-7 text-brand-500" />,
                  title: 'Veja seu funil',
                  desc: 'Acompanhe de onde os cliques estão vindo em tempo real e descubra qual canal vende mais.',
                  delay: 'delay-300'
                },
              ].map((item) => (
                <div key={item.step} className={`relative group bg-white rounded-3xl border border-gray-100 p-10 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 animate-slide-up opacity-0 fill-mode-forwards ${item.delay}`}>
                  <div className="absolute -top-4 left-8 inline-flex h-8 w-12 items-center justify-center rounded-2xl bg-brand-500 text-sm font-black text-white shadow-lg shadow-brand-500/30">
                    {item.step}
                  </div>
                  <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 group-hover:scale-110 transition-transform">
                    {item.icon}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{item.title}</h3>
                  <p className="text-gray-500 leading-relaxed text-sm md:text-base">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* === FUNCIONALIDADES === */}
        <section className="py-24 bg-white overflow-hidden">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
              <div className="animate-reveal-left opacity-0 fill-mode-forwards">
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
                  Tudo que você precisa para <br/>
                  <span className="text-brand-600">converter mais leads</span>
                </h2>
                <p className="text-xl text-gray-500 mb-10 leading-relaxed">
                  Uma ferramenta completa, desenhada para quem não quer perder tempo e deseja profissionalizar seu atendimento no WhatsApp.
                </p>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
                  {[
                    { icon: <MessageSquare className="h-5 w-5" />, text: 'Mensagem automática baseada no link' },
                    { icon: <MousePointerClick className="h-5 w-5" />, text: 'Rastreamento de cliques por segundo' },
                    { icon: <Instagram className="h-5 w-5" />, text: 'Origem inteligente dos visitantes' },
                    { icon: <QrCode className="h-5 w-5" />, text: 'QR Code instantâneo para impressão' },
                    { icon: <BarChart2 className="h-5 w-5" />, text: 'Estatísticas de performance simplificadas' },
                    { icon: <Link2 className="h-5 w-5" />, text: 'Links curtos e profissionais' },
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 group">
                      <div className="flex-shrink-0 h-10 w-10 rounded-xl bg-brand-50 text-brand-500 flex items-center justify-center group-hover:bg-brand-500 group-hover:text-white transition-all duration-300">
                        {item.icon}
                      </div>
                      <span className="text-gray-700 font-medium">{item.text}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-4">
                  <Link href="/cadastro">
                    <Button size="lg" className="h-14 px-8 text-lg">
                      Impulsionar minhas vendas
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Feature Grid Animation */}
              <div className="relative animate-slide-up delay-300 opacity-0 fill-mode-forwards">
                 <div className="absolute inset-0 bg-brand-100/30 blur-3xl rounded-full scale-110"></div>
                 <div className="relative grid grid-cols-2 gap-6">
                    {[
                      { icon: <Zap className="h-6 w-6 text-yellow-500" />, bg: 'bg-yellow-50', title: 'Setup em 2 min', desc: 'Sem burocracia, crie e use' },
                      { icon: <BarChart2 className="h-6 w-6 text-blue-500" />, bg: 'bg-blue-50', title: 'Relatórios', desc: 'Acompanhe de onde vêm seus leads' },
                      { icon: <QrCode className="h-6 w-6 text-purple-500" />, bg: 'bg-purple-50', title: 'Materiais Físicos', desc: 'Gere o QR Code e imprima na hora' },
                      { icon: <MessageSquare className="h-6 w-6 text-brand-500" />, bg: 'bg-brand-50', title: 'Contexto', desc: 'Já saiba o que o lead quer' },
                    ].map((card, i) => (
                      <div key={i} className="glass rounded-3xl p-8 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border-white/40">
                        <div className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${card.bg} mb-4 shadow-inner`}>
                          {card.icon}
                        </div>
                        <h4 className="font-bold text-gray-900 text-base mb-2">{card.title}</h4>
                        <p className="text-gray-500 text-sm leading-relaxed">{card.desc}</p>
                      </div>
                    ))}
                 </div>
              </div>
            </div>
          </div>
        </section>

        {/* === PLANOS === */}
        <section id="planos" className="py-24 bg-gray-50 relative overflow-hidden">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center mb-20 animate-slide-up opacity-0 fill-mode-forwards">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Investimento que se paga</h2>
              <p className="text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed">Assine o plano ideal para a sua estrutura atual e evolua com a gente.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-5xl mx-auto">
              {/* Plano Grátis */}
              <div className="rounded-[2.5rem] border border-gray-200 bg-white p-12 shadow-sm hover:shadow-lg transition-all animate-slide-up delay-100 opacity-0 fill-mode-forwards">
                <div className="mb-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Plano Grátis</h3>
                  <p className="text-gray-500">Para começar a validação</p>
                </div>
                <div className="text-5xl font-black text-gray-900 mb-8 tracking-tighter">R$ 0<span className="text-lg font-medium text-gray-400">/mês</span></div>
                <ul className="space-y-4 mb-10">
                  {['3 links ativos', '500 cliques/mês', 'QR Code padrão ZapFunil', 'Estatísticas de origem básicas'].map(f => (
                    <li key={f} className="flex items-center gap-3 text-gray-600">
                      <div className="h-5 w-5 rounded-full bg-brand-50 flex items-center justify-center">
                        <CheckCircle className="h-4 w-4 text-brand-500" />
                      </div>
                      <span className="font-medium text-sm md:text-base">{f}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/cadastro" className="block">
                  <Button variant="ghost" className="w-full h-14 text-lg font-bold border-gray-200 hover:bg-gray-50">Começar grátis</Button>
                </Link>
              </div>

              {/* Plano Pro */}
              <div className="rounded-[2.5rem] border-4 border-brand-500 bg-white p-12 relative shadow-2xl shadow-brand-500/20 transform md:scale-105 active:scale-100 transition-all animate-slide-up delay-200 opacity-0 fill-mode-forwards">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center rounded-full bg-brand-500 px-6 py-2 text-sm font-black uppercase tracking-widest text-white shadow-xl">
                    FOCO EM VENDAS
                  </span>
                </div>
                <div className="mb-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Plano Pro</h3>
                  <p className="text-gray-500">Links ilimitados e sem barreiras</p>
                </div>
                <div className="text-5xl font-black text-gray-900 mb-8 tracking-tighter">R$ 29<span className="text-lg font-medium text-gray-400">/mês</span></div>
                <ul className="space-y-4 mb-10">
                  {['Links ilimitados', 'Cliques ilimitados', 'QR Code personalizado', 'Analytics de origem avançado', 'Suporte VIP via WhatsApp', 'Relatórios para clientes'].map(f => (
                    <li key={f} className="flex items-center gap-3 text-gray-900">
                      <div className="h-5 w-5 rounded-full bg-brand-500 flex items-center justify-center">
                        <CheckCircle className="h-4 w-4 text-white" />
                      </div>
                      <span className="font-bold text-sm md:text-base">{f}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/cadastro" className="block">
                  <Button className="w-full h-14 text-lg font-black shadow-lg shadow-brand-500/30">Assinar agora o Pro</Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* === CTA FINAL === */}
        <section className="py-24 bg-brand-600 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
             <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
          </div>
          <div className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-8 tracking-tight">
              Pronto para profissionalizar suas vendas?
            </h2>
            <p className="text-brand-100 text-xl mb-12 leading-relaxed">
              Junte-se a centenas de empresas que já transformaram seus links de WhatsApp em um canal de vendas rastreável e lucrativo.
            </p>
            <Link href="/cadastro">
              <Button variant="secondary" size="lg" className="h-16 px-10 text-xl font-black shadow-2xl">
                Criar minha conta grátis
                <ArrowRight className="h-6 w-6 ml-2" />
              </Button>
            </Link>
            <p className="mt-6 text-brand-200 text-sm font-medium">
               Setup em menos de 2 minutos. Comece agora.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
