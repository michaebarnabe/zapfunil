import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'

export const dynamic = 'force-dynamic'
export const maxDuration = 300 // 5 minutes max for API execution in Vercel if needed

export async function POST(req: Request) {
  try {
    // 1. Validar autorização (Cron Secret)
    const authHeader = req.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createServerSupabaseClient()

    // 2. Buscar todos os clientes
    const { data: clientes, error: errClientes } = await supabase
      .from('clientes')
      .select('id, nome')

    if (errClientes || !clientes) {
      throw new Error('Erro ao buscar clientes')
    }

    const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY
    if (!DEEPSEEK_API_KEY) {
      throw new Error('DEEPSEEK_API_KEY não configurada')
    }

    let sucessos = 0
    let falhas = 0

    // 3. Processar cada cliente
    for (const cliente of clientes) {
      try {
        // Pega os links do cliente
        const { data: links } = await supabase
          .from('links')
          .select('slug')
          .eq('cliente_id', cliente.id)

        const slugs = links?.map(l => l.slug) || []
        
        if (slugs.length === 0) {
          continue // Cliente sem links, ignora
        }

        // Pega eventos dos últimos 30 dias para pegar os session_ids
        const trintaDiasAtras = new Date()
        trintaDiasAtras.setDate(trintaDiasAtras.getDate() - 30)

        const { data: events } = await supabase
          .from('visitor_events' as any)
          .select('session_id, event, timestamp')
          .in('slug', slugs)
          .gte('timestamp', trintaDiasAtras.toISOString()) as any

        if (!events || events.length === 0) {
          continue // Sem eventos, ignora
        }

        const sessionIds = Array.from(new Set(events.map((e: any) => e.session_id)))

        // Pega as sessões (visitantes)
        const { data: sessions } = await supabase
          .from('visitor_sessions' as any)
          .select('*')
          .in('id', sessionIds) as any

        if (!sessions || sessions.length === 0) {
          continue
        }

        // Agregando Dados para a IA
        const totalVisitantes = sessions.length
        const totalCliquesWpp = events.filter((e: any) => e.event === 'whatsapp_open').length
        const taxaConversao = totalVisitantes > 0 ? ((totalCliquesWpp / totalVisitantes) * 100).toFixed(2) : '0'

        const origens: Record<string, number> = {}
        const dispositivos: Record<string, number> = {}
        const scores = { quente: 0, curioso: 0, frio: 0 }

        sessions.forEach((s: any) => {
          // Origens
          const source = s.source || 'Desconhecida'
          origens[source] = (origens[source] || 0) + 1

          // Dispositivos
          const device = s.device || 'Desconhecido'
          dispositivos[device] = (dispositivos[device] || 0) + 1

          // Score
          const score = s.behavior_score || 0
          if (score >= 70) scores.quente++
          else if (score >= 30) scores.curioso++
          else scores.frio++
        })

        const topOrigens = Object.entries(origens).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => `${e[0]}: ${e[1]}`).join(', ')
        const topDispositivos = Object.entries(dispositivos).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => `${e[0]}: ${e[1]}`).join(', ')

        const metricasResumo = {
          totalVisitantes,
          totalCliquesWpp,
          taxaConversao,
          topOrigens,
          topDispositivos,
          scores
        }

        const prompt = `Você é um Analista de Dados e Especialista em Marketing de Conversão (Growth Hacker).
Abaixo estão os dados reais do comportamento de leads nos últimos 30 dias para o cliente "${cliente.nome}".

DADOS CONSOLIDADOS (Últimos 30 Dias):
- Total de Visitantes Únicos: ${totalVisitantes}
- Cliques no Botão de WhatsApp: ${totalCliquesWpp}
- Taxa de Conversão (Visita -> WhatsApp): ${taxaConversao}%
- Perfil de Engajamento (Score): ${scores.quente} Quentes, ${scores.curioso} Curiosos, ${scores.frio} Frios
- Principais Origens de Tráfego: ${topOrigens || 'Nenhuma rastreada'}
- Principais Dispositivos: ${topDispositivos}

SUA TAREFA:
Escreva um "Resumo Executivo Diário" focado em resultados.
1. Analise criticamente os números acima.
2. Identifique tendências, riscos (ex: taxa de conversão baixa, tráfego muito frio) ou grandes oportunidades.
3. Forneça de 2 a 3 recomendações PRÁTICAS e acionáveis para melhorar a qualidade dos leads ou aumentar a conversão.

DIRETRIZES DE FORMATO:
- O texto final deve ser lido diretamente pelo dono da empresa (o cliente final).
- Use tom profissional, consultivo e direto. Sem floreios excessivos.
- Use sintaxe Markdown (negritos, listas) para deixar a leitura escaneável e elegante.
- NÃO responda nada além do relatório (não diga "Aqui está o relatório", apenas comece o texto diretamente).`

        // Chamada para a API do DeepSeek
        const aiResponse = await fetch('https://api.deepseek.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
          },
          body: JSON.stringify({
            model: 'deepseek-chat',
            messages: [
              { role: 'system', content: 'Você é um assistente de inteligência de negócios focado em análise de tráfego.' },
              { role: 'user', content: prompt }
            ],
            temperature: 0.7,
            max_tokens: 1500
          })
        })

        if (!aiResponse.ok) {
          const errText = await aiResponse.text()
          console.error(`Erro DeepSeek para cliente ${cliente.id}:`, errText)
          falhas++
          continue
        }

        const aiData = await aiResponse.json()
        const conteudoMarkdown = aiData.choices[0]?.message?.content

        if (conteudoMarkdown) {
          // Salvar na tabela ai_insights
          await supabase.from('ai_insights').insert({
            cliente_id: cliente.id,
            resumo_markdown: conteudoMarkdown,
            metricas_resumo: metricasResumo
          })
          sucessos++
        } else {
          falhas++
        }

      } catch (err: any) {
        console.error(`Erro ao processar cliente ${cliente.id}:`, err.message)
        falhas++
      }
    }

    return NextResponse.json({
      message: 'Processamento concluído',
      resultados: { sucessos, falhas }
    })

  } catch (err: any) {
    console.error('Erro no Cron de Insights:', err.message)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
