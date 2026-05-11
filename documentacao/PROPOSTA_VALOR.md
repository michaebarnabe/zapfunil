# 🚀 IntelLead: Briefing de Negócio e Proposta de Valor

Este documento detalha o modelo de negócio, a solução de mercado e o diferencial competitivo do ZapFunil, com o objetivo de servir como base para estratégias de branding, naming e marketing.

---

## 1. O Que o Sistema Resolve (A Dor)
Hoje, quem vende pelo WhatsApp sofre com o "abismo do clique". Eles criam anúncios, as pessoas clicam, mas o vendedor não tem ideia de:
- Quem é o lead antes de ele mandar a primeira mensagem?
- Esse lead é um curioso (score baixo) ou um potencial comprador (score alto)?
- Qual canal de anúncio está trazendo os leads mais qualificados (ROI real)?
- Por que os cliques acontecem, mas as vendas não?
- Em quais dias e horários meu público está mais ativo?

**O ZapFunil resolve a cegueira de dados no início do funil de vendas via WhatsApp.**

---

## 2. A Solução (O "Cérebro")
O sistema não é apenas um encurtador de links. Ele é uma **camada de inteligência** entre o anúncio e a conversa.

### Diferenciais Práticos:
- **Filtro de Qualidade (Intention Score):** O algoritmo analisa device, horário comercial, frequência de IP e tempo na página para atribuir uma nota (0-100). Baixo (0-40) = curioso. Médio (41-70) = interesse. Alto (71-100) = comprador potencial.
- **Geolocalização Inteligente:** Cada clique captura cidade e estado automaticamente via IP, permitindo saber de onde vem o lead.
- **Heatmap 24/7:** Matriz que mostra os picos de tráfego por dia da semana e hora, para otimizar campanhas e saber quando o time de vendas deve estar mais atento.
- **Channel Ranking:** Classificação automática dos canais (Instagram, Google, Direto, etc.) por qualidade de lead.
- **Profissionalismo e Marca (Domínios Customizados):** Ao invés de usar links genéricos (wa.me), o cliente usa o próprio domínio (ex: `oferta.meusite.com.br`), o que gera confiança e autoridade.
- **Pixels de Conversão com Handshake:** Disparo de eventos Lead/Conversion para Meta e Google Ads com validação real das event IDs antes de abrir o WhatsApp.
- **Segurança de Dados de Nível Empresarial (Hardening RLS):** Arquitetura fechada no Supabase que protege os números de WhatsApp e tokens de relatórios contra qualquer acesso não autorizado ou vazamento de dados.

---

## 3. O Que o Cliente Precisa Saber (Valor Percebido)
O cliente não compra um "link", ele compra **otimização de tempo e dinheiro**.
1. **Pare de gastar dinheiro com curioso:** Saiba qual anúncio traz o lead que realmente quer comprar.
2. **Esteja presente na hora certa:** O Heatmap mostra quando seu time de vendas deve estar mais atento.
3. **Sua marca em primeiro lugar:** Use seu próprio domínio e não dependa de plataformas de terceiros para sua autoridade de marca.
4. **Decisões baseadas em dados, não em "achismo":** Tenha um dashboard que mostra o real comportamento do seu cliente.

---

## 4. Público-Alvo (Persona)
- **Gestores de Tráfego:** Precisam provar para seus clientes que os leads que eles trazem são de qualidade e quais campanhas trazem ROI.
- **Dono de E-commerce/Infoprodutores:** Vendem via WhatsApp e precisam saber qual influenciador ou anúncio performou melhor.
- **Agências de Marketing:** Querem oferecer um diferencial tecnológico para seus clientes de consultoria.
- **Pequenos Empreendedores:** Precisam profissionalizar o atendimento e parar de perder tempo com leads desqualificados.
- **Freelancers/Consultores:** Querem passar profissionalismo naBio do Instagram.

---

## 5. Modelo de Negócio (SaaS)
- **Acesso Democrática (Trial):** O usuário entra, testa todas as ferramentas avançadas por 14 dias e sente o poder dos dados. Sem necessidade de cartão de crédito.
- **Assinatura PRO (R$ 39,90/mês):** Links ilimitados e todas as métricas de inteligência por um valor fixo. Não limitamos por cliques ou volume de dados — limitamos por acesso à plataforma.
- **Whitelist PRO:** E-mails de parceiros/influencers cadastrados recebem 365 dias de PRO automaticamente no cadastro.
- **Painel Administrativo:** Área segregada para gestão de clientes, planos, métricas operacionais e configurações globais (domínios, whitelist).

---

## 6. Sugestão de Conceitos para Naming/Marketing
Ao treinar sua próxima IA, peça para ela explorar nomes e propostas que giram em torno de:
- **Visibilidade:** "Enxergar o invisível", "Fim da cegueira de dados".
- **Inteligência:** "Cérebro do WhatsApp", "Cliques Inteligentes".
- **Aceleração:** "Funil Ágil", "Conversões Rápidas".
- **Autoridade:** "Sua Marca", "Domínio de Vendas".

---

## 7. Status Técnico Atual
- **Stack:** Next.js 15 + React 19 + Tailwind CSS + Supabase (PostgreSQL)
- **Backend:** Next.js API Routes (Edge Runtime)
- **Infraestrutura:** Vercel Edge Runtime para redirecionamento ultra-rápido
- **Geolocalização:** Vercel Edge Headers (x-vercel-ip-city/region) - gratuito
- **Analytics:** Scores, Heatmap, Geo, Channel Ranking, ICP Profile
- **Pixels:** Meta Pixel e Google Ads com handshake de validação
- **Dashboard:** cards de métricas, tabela de links, gráficos de origem
- **Gestão:** Painel administrativo com CRUD de clientes, controle de planos e configurações globais
- **Relatórios:** Token seguro expirável para compartilhamento público
- **Mensagem:** Enriquecimento automático com score, cidade e origem
- **E-mails:** Brevo (transacionais)
- **Pagamentos:** Stripe (assinaturas)
- **Segurança:** Hardening RLS (Supabase) + Tokens UUID de alta entropia para relatórios
- **Domínios customizados:** Em desenvolvimento

## 8. Diferenciais Competitivos para Comercial
1. **Score de Intenção Own:** Algoritmo próprio que não existe em concorrentes
2. **Heatmap 24/7:** Mostra quando o lead está mais propenso a comprar
3. **Trial de 14 dias:** Sem burocracia, sem cartão — experiência completa
4. **Page intersticial com pixels:** Validação real antes do redirect (diferente de solutions simples)
5. **Mensagem com Contexto:** Mensagem automática inclui score, cidade e origem do lead
6. **Relatórios Compartilháveis:** Token seguro para clientes visualizarem performance online
7. **Mensagem Personalizada por Link:** Cada link pode ter sua própria mensagem automática
8. **Controle de Disponibilidade:** Botão de Pausar/Ativar link para controle total do tráfego.
- **Privacidade por Design (Data Protection):** Hardening de banco de dados que impede a visualização de dados sensíveis de leads por terceiros.
