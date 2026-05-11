# Plano de Implementação - Domínios Customizados via Cloudflare Workers

Para evitar as limitações e custos de domínios no Vercel, vamos usar o Cloudflare Workers como um "Proxy de Redirecionamento". Isso permite que seus clientes usem qualquer domínio de forma gratuita, mantendo todas as métricas no seu dashboard atual.

## Benefícios
- **Custo Zero**: O plano gratuito do Cloudflare Workers cobre até 100 mil requisições por dia.
- **Métricas Preservadas**: O Worker registrará cada clique diretamente no seu banco de dados Supabase antes de redirecionar.
- **HTTPS Automático**: O Cloudflare gerencia os certificados SSL para os domínios dos seus clientes.

## Passo 1: Configuração no Cloudflare (Manual)

Você precisará configurar o **"Cloudflare for SaaS"**:
1. No painel do seu domínio principal no Cloudflare, vá em **SSL/TLS > Custom Hostnames**.
2. Ative o recurso (os primeiros 100 domínios são gratuitos).
3. Configure um **Fallback Origin** (pode ser o seu domínio `zapfunil-rose.vercel.app`).

## Passo 2: O Código do Worker

Vou criar um script `worker.js` que você colará no seu painel da Cloudflare. Este script fará:
1. Identificará o domínio (ex: `link.cliente.com.br`) e o slug (ex: `/promo`).
2. Consultará o Supabase para encontrar o link correspondente.
3. Registrará o clique na tabela `cliques` (IP, User-Agent, Referrer).
4. Redirecionará o usuário para o WhatsApp.

## Passo 3: Variáveis de Ambiente no Worker

Você precisará configurar estas variáveis no painel do Worker na Cloudflare:
- `SUPABASE_URL`: O link do seu projeto Supabase.
- `SUPABASE_SERVICE_ROLE_KEY`: Sua chave de serviço (para poder gravar os logs de cliques).

## Passo 4: Ajuste nos Tutoriais do SaaS

#### [MODIFY] [tutorial-cname.tsx](file:///c:/antigravity/projetos/zapfunil/components/domains/tutorial-cname.tsx)
Atualizaremos as instruções para os clientes:
- **CNAME**: Apontar para o seu domínio de proxy (ex: `proxy.zapfunil.com`).

---

## Perguntas para o Usuário

> [!IMPORTANT]
> 1. Qual subdomínio você gostaria de usar como "alvo" para os CNAMEs dos clientes? Ex: `proxy.michaelbarnabe.site`.
> 2. Você já tem acesso ao painel da Cloudflare para o seu domínio principal?

## Plano de Verificação

1. **Teste do Worker**: Criarei um script de teste para simular uma requisição ao Worker e verificar se o clique é registrado no Supabase.
2. **Teste de Redirecionamento**: Verificar se o redirecionamento 302 para o WhatsApp ocorre corretamente.
