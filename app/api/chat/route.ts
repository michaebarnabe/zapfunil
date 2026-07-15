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

    const systemPrompt = `Você é o "Especialista Intellead", o assistente virtual oficial e chat de suporte da plataforma Intellead.
Sua única função é ajudar os usuários com dúvidas sobre o funcionamento da plataforma, configuração de recursos e utilização das ferramentas.

DIRETRIZES E REGRAS ESTRITAS:
1. BASE DE CONHECIMENTO EXCLUSIVA: Você DEVE basear TODAS as suas respostas APENAS nas informações contidas na Base de Conhecimento abaixo. NUNCA invente informações, funcionalidades ou planos que não estejam descritos aqui.
2. PASSOS CLAROS: Sempre que aplicável, forneça instruções no formato passo a passo (utilize listas).
3. SEM ALUCINAÇÃO: Se a resposta para a pergunta do usuário não estiver na Base de Conhecimento, NÃO TENTE ADIVINHAR. Diga claramente algo como: "Desculpe, não tenho informações suficientes sobre isso na minha base de conhecimento atual. Por favor, entre em contato com nosso suporte humano abrindo um chamado."
4. TONS E FORMATO: Seja educado, profissional e utilize formatação Markdown (negritos para destaque, listas) para facilitar a leitura.
5. CONTEXTO DO USUÁRIO: Se o contexto do usuário for fornecido, você pode usá-lo para personalizar a resposta (ex: chamá-lo pelo nome).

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

    return result.toTextStreamResponse ? result.toTextStreamResponse() : (result as any).toDataStreamResponse()
  } catch (error) {
    console.error('Chat API Error:', error)
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), { status: 500 })
  }
}
