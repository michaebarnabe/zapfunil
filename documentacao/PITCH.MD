# Documentação Técnica: ZapFunil (IntelLead)

## 1. VISÃO GERAL DO SISTEMA
O sistema é uma plataforma **SaaS (Software as a Service)** de redirecionamento inteligente para WhatsApp. Sua principal função é atuar como uma camada intermediária entre um clique de anúncio/link e o aplicativo do WhatsApp, permitindo:
*   **Captura de Analytics**: Registro detalhado de métricas de tráfego.
*   **Inteligência de Intenção**: Atribuição de um score de "qualidade" ao clique.
*   **Rastreamento de Conversão**: Disparo de pixels (Meta/Google) através de uma página intersticial.
*   **Enriquecimento de Mensagem**: Inclusão automática de dados contextuais (origem, localização, score) na mensagem enviada pelo usuário.

---

## 2. ARQUITETURA

### Frontend
*   **Framework**: Next.js 15 (App Router).
*   **Estilização**: Tailwind CSS.
*   **Componentes UI**: Lucide React para ícones, Sonner para notificações.
*   **Estado e Dados**: React 19 com hooks nativos e integração direta com o cliente Supabase.

### Backend
*   **Tecnologia**: Next.js API Routes (Edge Runtime/Serverless).
*   **Banco de Dados**: Supabase (PostgreSQL).
*   **Autenticação**: Gerenciada via cookies de sessão (`intellead_session`) e JWT simplificado codificado em Base64 para verificação rápida no Middleware.
*   **Validação**: Zod para esquemas de dados.

### Infraestrutura
*   **Hospedagem**: Vercel (Otimizado para Edge Functions).
*   **Geolocalização**: Capturada via Headers da Vercel (`x-vercel-ip-city`, `x-vercel-ip-country-region`) ou fallback para a API externa `ip-api.com`.

---

## 3. FLUXO COMPLETO DO CLIQUE

O fluxo de dados quando um visitante clica em um link (ex: `zapfunil.com/oferta-vip`) é o seguinte:

1.  **Interceptação (Middleware)**:
    *   O `middleware.ts` identifica que o caminho não é uma rota interna (dashboard, api, etc.).
    *   Ele reescreve internamente a requisição para a rota de processamento (Nota: existe uma ambiguidade no código entre `/api/redirect` e a rota dinâmica `/[slug]`).

2.  **Processamento e Coleta (`app/[slug]/route.ts`)**:
    *   **Identificação**: O sistema busca o `slug` na tabela `links`.
    *   **Coleta de Metadados**: Captura `IP`, `User-Agent`, `Referrer` e parâmetros `UTM` (`source`, `medium`, `campaign`, `content`, `term`).
    *   **Analytics Intelligence**:
        *   Calcula o `device_type` (Mobile, Tablet ou Desktop).
        *   Calcula o **Intention Score** (0-100) com base no dispositivo, horário de Brasília (BRT) e frequência do IP.
        *   Busca a geolocalização (Cidade/Estado) via IP.
    *   **Persistência**: Registra um novo registro na tabela `cliques` (processo assíncrono *fire-and-forget*).

3.  **Decisão de Redirecionamento**:
    *   **Com Pixel**: Se o link possui `pixel_meta_id` ou `pixel_google_id` configurado, o usuário é redirecionado para `/r/[slug]` (Página Intersticial).
    *   **Sem Pixel**: O usuário é redirecionado diretamente para a URL do WhatsApp via código `302`.

4.  **Página Intersticial (`app/r/[slug]/page.tsx`)**:
    *   A página carrega os scripts do **Meta Pixel (evento Lead)** e **Google Ads (evento conversion)**.
    *   Exibe um spinner visual ("Preparando sua conversa...").
    *   Após **1.5 segundos** (tempo para garantir o disparo dos pixels), um script JS executa o redirecionamento final para o WhatsApp.

5.  **Abertura do WhatsApp**:
    *   A URL final é gerada pela função `gerarUrlWhatsApp`.
    *   Se a "Mensagem de Contexto" estiver ativa, a mensagem é enriquecida com dados como: *"Olá! [Vim do Instagram] [Score: 85] [São Paulo/SP]"*.

---

## 4. BANCO DE DADOS

### Tabela: `usuarios`
| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | `uuid` | PK, Identificador único. |
| `email` | `text` | E-mail do usuário (Único). |
| `senha_hash` | `text` | Hash da senha. |
| `plano` | `text` | 'free', 'trial' ou 'pro'. |
| `role` | `text` | 'user' ou 'admin'. |
| `trial_expires_at` | `timestamp` | Data de expiração do teste. |

### Tabela: `links`
| Campo | Tipo | Descrição | Relacionamento |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | PK. | |
| `usuario_id` | `uuid` | FK para `usuarios`. | 1:N |
| `slug` | `text` | O texto da URL curta (Único). | |
| `numero_whatsapp` | `text` | Número com DDI. | |
| `mensagem` | `text` | Texto padrão da mensagem. | |
| `pixel_meta_id` | `text` | ID do Pixel do Facebook. | |
| `pixel_google_id` | `text` | ID do Google Ads. | |
| `mensagem_contexto`| `boolean`| Se deve enriquecer a mensagem. | |

### Tabela: `cliques`
| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | `uuid` | PK. |
| `link_id` | `uuid` | FK para `links`. |
| `data_clique` | `timestamp` | Data/hora (Default: now). |
| `ip` | `text` | Endereço IP do visitante. |
| `user_agent` | `text` | String do navegador/dispositivo. |
| `referrer` | `text` | URL de origem (ex: instagram.com). |
| `utm_source` | `text` | Origem da campanha. |
| `intention_score` | `integer` | Score calculado (0-100). |
| `cidade` / `estado` | `text` | Dados geográficos capturados. |

---

## 5. EVENTOS E TRACKING

*   **Evento Registrado**: O único evento de tracking persistido no banco é o **Clique**.
*   **O que é salvo por clique**:
    *   Identidade técnica: IP, User Agent.
    *   Contexto: Referrer completo e 5 parâmetros UTM.
    *   Inteligência: Score de intenção, Tipo de dispositivo.
    *   Localização: Cidade e Estado.
*   **O que NÃO está sendo salvo (Limitações de Dados)**:
    *   **Identificação de Usuário Único**: Não há uso de Cookies de rastreamento ou Fingerprinting avançado para identificar se o mesmo usuário clicou em links diferentes em momentos distintos.
    *   **Evento de Conversão Real**: O sistema sabe que o usuário *foi enviado* para o WhatsApp, mas não sabe se ele clicou no botão "Enviar" dentro do app do WhatsApp.
    *   **Tracking de Retorno**: Não há registro de "Voltou após X dias".

---

## 6. LIMITAÇÕES DO SISTEMA

1.  **Não identificação de Lead**: O sistema não captura o nome ou telefone do visitante *antes* dele enviar a mensagem no WhatsApp. Ele é apenas um "IP".
2.  **Ambiguidade de Redirecionamento**: O `middleware.ts` aponta para `/api/redirect`, mas as funções mais inteligentes (Pixels e UTMs completos) estão em `app/[slug]/route.ts`. No estado atual, há o risco de uma rota sobrescrever a outra ou de funções avançadas não serem executadas se o middleware estiver ativo.
3.  **Dependência de 1.5s**: O redirecionamento com pixel depende de um `setTimeout` fixo, o que pode ser lento para conexões ruins ou insuficiente para carregar scripts pesados.
4.  **Geolocalização Gratuita**: O uso de `ip-api.com` tem limites de requisições por minuto que podem ser atingidos em caso de picos de tráfego.

---

## 7. PONTOS DE EXTENSÃO

1.  **Webhooks de Disparo**: No momento do clique, o sistema poderia disparar um Webhook para CRMs (como RD Station ou Hubspot).
2.  **A/B Testing**: A estrutura da tabela `links` permite facilmente a adição de um campo `numero_whatsapp_b` para rotacionar atendentes.
3.  **Custom Domains**: Existe uma tabela `domains` e `dominios_sistema` já criada, indicando que o sistema está preparado para permitir que usuários usem seus próprios domínios (ex: `link.meunegocio.com/slug`).
4.  **Lead Magnet Intersticial**: A página `/r/[slug]` pode ser estendida para exibir um formulário rápido (nome/email) antes de liberar o botão do WhatsApp.
