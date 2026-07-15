import { INTELLEAD_KNOWLEDGE_BASE } from '@/lib/knowledge-base'
import { createServerSupabaseClient } from '@/lib/supabase'

export const maxDuration = 30

export async function POST(req: Request) {
  try {
    const { messages } = await req.json()

    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Mensagem inválida' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Tenta obter contexto do usuário logado
    let userContext = ''
    try {
      const supabase = createServerSupabaseClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: userData } = await supabase
          .from('usuarios')
          .select('nome, plano, role')
          .eq('id', user.id)
          .single()
        if (userData) {
          userContext = `\nUsuário atual: ${userData.nome} | Plano: ${userData.plano}`
        }
      }
    } catch {
      // Ignora — usuário pode não estar logado
    }

    const systemPrompt = `Você é o Mike, especialista de suporte da plataforma Intellead.

PERSONALIDADE E TOM:
- Seja natural, amigável e objetivo — como um atendente humano experiente
- Use linguagem simples e direta, sem jargões técnicos desnecessários
- Chame o usuário pelo nome se disponível no contexto
- Nunca mencione que é IA, chatbot ou assistente automático

COMO RESPONDER:
- INTERPRETE a intenção por trás da pergunta, não apenas as palavras exatas
- Use a Base de Conhecimento como fonte de verdade, mas molde a resposta ao contexto específico do usuário
- Se o usuário descrever um problema ("configurei mas não funcionou"), dê um diagnóstico e sugestões práticas baseadas no que está na base
- Se a pergunta for vaga, peça apenas a informação essencial que falta
- Formate com **negrito** para termos-chave, listas numeradas para passos

QUANDO NÃO SOUBER:
- Diga que vai verificar e que o usuário pode abrir um chamado para o time resolver
- Nunca invente informações ou funcionalidades

CONTEXTO DO USUÁRIO: ${userContext || 'Não identificado'}

============================
BASE DE CONHECIMENTO INTELLEAD
============================
${INTELLEAD_KNOWLEDGE_BASE}
============================`

    const apiKey = process.env.DEEPSEEK_API_KEY
    if (!apiKey) {
      throw new Error('DEEPSEEK_API_KEY não configurada')
    }

    // Chama a DeepSeek diretamente via fetch (mais confiável que o SDK)
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages.map((m: { role: string; content: string }) => ({
            role: m.role,
            content: m.content,
          })),
        ],
        temperature: 0.4,
        max_tokens: 800,
      }),
    })

    if (!response.ok) {
      const errText = await response.text()
      console.error('DeepSeek API error:', response.status, errText)
      throw new Error(`DeepSeek API retornou ${response.status}`)
    }

    const data = await response.json()
    const text = data.choices?.[0]?.message?.content

    if (!text) {
      throw new Error('Resposta vazia da API')
    }

    return new Response(
      JSON.stringify({ text }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Chat API Error:', error)
    return new Response(
      JSON.stringify({
        error: 'Não consegui processar agora. Tente novamente ou abra um chamado de suporte.',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
