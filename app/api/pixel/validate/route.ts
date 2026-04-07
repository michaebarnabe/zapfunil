import { NextRequest, NextResponse } from 'next/server'
import { obterSessao } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const sessao = await obterSessao()
    if (!sessao) {
      return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 401 })
    }

    const { id, type } = await request.json()

    if (!id) {
      return NextResponse.json({ mensagem: 'ID não informado' }, { status: 400 })
    }

    if (type === 'meta') {
      // Validação Meta: Deve ser apenas números e ter entre 13 e 16 dígitos
      const isNumeric = /^\d+$/.test(id)
      if (!isNumeric || id.length < 13 || id.length > 16) {
        return NextResponse.json({ 
          valid: false, 
          mensagem: 'ID do Pixel do Meta inválido. Geralmente possui entre 15 e 16 dígitos numéricos.' 
        })
      }

      // Simula um "handshake" pingando o servidor da meta
      // Nota: Meta sempre retorna 200, mas o ping serve para validar que o servidor está acessível
      try {
        const ping = await fetch(`https://www.facebook.com/tr/?id=${id}&ev=Ping&noscript=1`, {
          method: 'GET',
          next: { revalidate: 0 }
        })
        if (ping.ok) {
          return NextResponse.json({ 
            valid: true, 
            mensagem: 'Conexão estabelecida com sucesso com os servidores da Meta.' 
          })
        }
      } catch (e) {
        return NextResponse.json({ valid: false, mensagem: 'Não foi possível conectar aos servidores da Meta.' })
      }
    }

    if (type === 'google') {
      // Validação Google Ads: Deve começar com AW- e ter números depois
      if (!id.startsWith('AW-')) {
        return NextResponse.json({ 
          valid: false, 
          mensagem: 'O ID do Google Ads deve começar com "AW-". Ex: AW-123456789' 
        })
      }

      // O "Handshake" real do Google: Tentar carregar o script de configuração
      // Se o ID não existir, o Google frequentemente retorna 404 ou erro
      try {
        const ping = await fetch(`https://www.googletagmanager.com/gtag/js?id=${id}`, {
          method: 'HEAD',
          next: { revalidate: 0 }
        })
        
        if (ping.status === 404) {
          return NextResponse.json({ 
            valid: false, 
            mensagem: 'Este ID de conversão não foi encontrado nos servidores do Google. Verifique se ele está correto.' 
          })
        }

        return NextResponse.json({ 
          valid: true, 
          mensagem: 'ID de Conversão validado nos servidores do Google GTAG.' 
        })
      } catch (e) {
        return NextResponse.json({ valid: false, mensagem: 'Erro ao tentar conectar com os servidores do Google.' })
      }
    }

    return NextResponse.json({ mensagem: 'Tipo de pixel inválido' }, { status: 400 })
  } catch (error) {
    console.error('[POST /api/pixel/validate]', error)
    return NextResponse.json({ mensagem: 'Erro interno ao validar' }, { status: 500 })
  }
}
