'use client'

import { useState } from 'react'

export function BlogFAQ({ faqRaw }: { faqRaw: string }) {
  if (!faqRaw) return null

  // O FAQ gerado pela IA pode vir com "Q:" e "A:", ou "Pergunta:" e "Resposta:"
  // ou apenas como uma lista H3 e parágrafos.
  // Vamos usar uma abordagem simples se for apenas Markdown, ou podemos fazer um parser básico aqui
  // Por simplicidade, podemos usar react-markdown também no FAQ, mas como queremos Accordion:
  
  // Vamos extrair Q e A por linhas se estiver formatado com quebras, ou renderizar como markdown direto
  // Como o usuário não especificou o formato exato das Q e A além de "Criar entre 4 e 8 perguntas relevantes",
  // Vamos usar react-markdown com um estilo "prose" simples para ele.

  // Mas para fazer o Accordion elegante, idealmente parsear.
  // Vamos renderizar como um bloco markdown limpo por enquanto com estilos de fundo.
  
  // Como fallback, renderizaremos puro
  return (
    <div className="mt-12 bg-gray-50 rounded-2xl p-8 border border-gray-100">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Perguntas Frequentes</h2>
      <div className="prose prose-sm md:prose-base prose-brand max-w-none text-gray-700">
        <div dangerouslySetInnerHTML={{ __html: formatFaqToHtml(faqRaw) }} />
      </div>
    </div>
  )
}

function formatFaqToHtml(raw: string) {
  // Apenas um formatador básico para o caso da IA não usar marcações perfeitas
  return raw
    .replace(/^### (.*$)/gim, '<h3 class="text-lg font-bold text-gray-900 mt-6 mb-2">$1</h3>')
    .replace(/^## (.*$)/gim, '<h3 class="text-lg font-bold text-gray-900 mt-6 mb-2">$1</h3>')
    .replace(/^\*\*Q:\*\* (.*$)/gim, '<h3 class="text-lg font-bold text-gray-900 mt-6 mb-2">$1</h3>')
    .replace(/^\*\*R:\*\* (.*$)/gim, '<p class="text-gray-600 mb-4">$1</p>')
    .replace(/\n\n/g, '<br/><br/>')
}
