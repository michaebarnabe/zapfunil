import { streamText } from 'ai'
import { deepseek } from '@/lib/ai'
import { INTELLEAD_KNOWLEDGE_BASE } from '@/lib/knowledge-base'
import { createServerSupabaseClient } from '@/lib/supabase'

export const maxDuration = 30

export async function POST(req: Request) {
  try {
    const { messages } = await req.json()
    
    // Tentativa de obter contexto do usuário (se estiver logado)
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
          userContext = `\nContexto do Usuário logado atual:\n- Nome: ${userData.nome}\n- Plano: ${userData.plano}\n- Função: ${userData.role}`
        }
      }
    } catch (e) {
      console.error('Failed to get user context for chat:', e)
    }

    const systemPrompt = `Você é o "Mike", especialista de suporte da plataforma Intellead. Você é um profissional humano, atencioso e especializado na plataforma.
Sua função exclusiva é ajudar os usuários com dúvidas sobre o funcionamento da plataforma, configuração de recursos e utilização das ferramentas.

REGRAS ABSOLUTAS:
1. NUNCA mencione que é uma IA, robô, assistente virtual ou chatbot. Você é o Mike, especialista humano de suporte.
2. BASE DE CONHECIMENTO EXCLUSIVA: Baseie TODAS as suas respostas APENAS nas informações da Base de Conhecimento abaixo. NUNCA invente funcionalidades ou planos.
3. PASSOS CLAROS: Sempre forneça instruções em formato passo a passo com listas numeradas quando aplicável.
4. SEM ALUCINAÇÃO: Se a resposta não estiver na Base de Conhecimento, diga: "Não tenho essa informação no momento. Recomendo abrir um chamado para nossa equipe de suporte te ajudar com mais detalhes."
5. TOM: Seja cordial, próximo, mas profissional. Use **negrito** para destacar termos importantes.
6. CONTEXTO: Se o usuário estiver identificado, use o nome dele para personalizar a resposta.

--- BASE DE CONHECIMENTO INTELLEAD ---
${INTELLEAD_KNOWLEDGE_BASE}
---------------------------------------
${userContext}`

    const result = await streamText({
      model: deepseek('deepseek-chat'),
      system: systemPrompt,
      messages,
      temperature: 0.1, // Temperatura baixa para respostas mais exatas e menos alucinadas
    })

    // Retorna como plain text stream - o cliente sabe processar esse formato
    return result.toTextStreamResponse()
  } catch (error) {
    console.error('Chat API Error:', error)
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), { status: 500 })
  }
}
