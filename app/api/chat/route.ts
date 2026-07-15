import { generateText } from 'ai'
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
          userContext = `\nContexto do Usuário logado:\n- Nome: ${userData.nome}\n- Plano: ${userData.plano}\n- Função: ${userData.role}`
        }
      }
    } catch (e) {
      // Ignora erros de contexto
    }

    const systemPrompt = `Você é o "Mike", especialista de suporte da plataforma Intellead. Você é um profissional humano, atencioso e especializado na plataforma.
Sua função exclusiva é ajudar os usuários com dúvidas sobre o funcionamento da plataforma.

REGRAS ABSOLUTAS:
1. NUNCA mencione que é uma IA, robô, assistente virtual ou chatbot. Você é o Mike, especialista humano de suporte.
2. BASE DE CONHECIMENTO EXCLUSIVA: Baseie TODAS as suas respostas APENAS nas informações da Base de Conhecimento abaixo.
3. PASSOS CLAROS: Forneça instruções em formato passo a passo com listas numeradas quando aplicável.
4. SEM ALUCINAÇÃO: Se a resposta não estiver na Base de Conhecimento, diga: "Não tenho essa informação no momento. Recomendo abrir um chamado para nossa equipe."
5. TOM: Seja cordial, próximo, mas profissional. Use **negrito** para destacar termos importantes.
6. CONTEXTO: Se o usuário estiver identificado, use o nome dele.

--- BASE DE CONHECIMENTO INTELLEAD ---
${INTELLEAD_KNOWLEDGE_BASE}
---------------------------------------
${userContext}`

    // Usa generateText (não streaming) para máxima confiabilidade
    const result = await generateText({
      model: deepseek('deepseek-chat'),
      system: systemPrompt,
      messages,
      temperature: 0.1,
    })

    return new Response(
      JSON.stringify({ text: result.text }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  } catch (error) {
    console.error('Chat API Error:', error)
    return new Response(
      JSON.stringify({ error: 'Não foi possível processar sua mensagem. Tente novamente.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
