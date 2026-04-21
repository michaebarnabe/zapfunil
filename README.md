# ⚡ INTEL LEAD

**INTEL LEAD** não é apenas um encurtador de links; é uma plataforma de **Analytics Intelligence** para WhatsApp. Transformamos cliques em dados acionáveis, ajudando empresas a entenderem o comportamento, a intenção e a qualidade do tráfego que chega ao seu time de vendas.

---

## 🚀 Funcionalidades Geniais

### 🧠 Analytics Intelligence
Nossa inteligência transforma dados brutos em insights estratégicos:
- **Intention Score (0-100)**: Algoritmo próprio que mede a qualidade do lead baseado em dispositivo, horário comercial, frequência de IP e tempo na página.
- **Geolocalização em Tempo Real**: Cidade e Estado capturados automaticamente via IP para cada clique.
- **Rastreio Granular de UTMs**: Identificação completa de Source, Medium, Campaign, Content e Term.
- **Heatmap 24/7**: Matriz 7×24 de cliques por dia da semana e hora (timezone America/Sao_Paulo).
- **Perfil do Cliente (ICP)**: Resumo automatizado do perfil técnico e comportamental dos visitantes.
- **Channel Ranking**: Classificação de canais por qualidade (Excelente/Bom/Regular) baseada no score médio.
- **Device Detection**: Identificação automática de Mobile, Tablet e Desktop.
- **Relatórios Públicos**: Compartilhe relatórios de performance comtoken seguro expirável.

### 🔗 Gestão de Links & Performance
- **Redirecionamento Inteligente**: Links ultra-rápidos com slugs personalizados e cache edge.
- **QR Codes Inteligentes**: Gerados automaticamente com rastreio de origem via parâmetro src.
- **Pixels de Conversão (Meta & Google)**: Página intersticial com handshake real para validação de event IDs.
- **Pausar/Ativar Links**: Controle total sobre a validade dos seus links com um clique.
- **Mensagem com Contexto**: Mensagem automática enriquecida com score, cidade e origem do lead.
- **Múltiplos Destinos**: Em desenvolvimento — distribuição de leads entre membros da equipe.

---

## 💰 Modelo SaaS (Trial/PRO)

O INTEL LEAD opera em um sistema de assinatura simplificado:
- **Trial PRO (14 dias)**: Acesso total a todas as ferramentas de inteligência logo no cadastro.
- **Plano Único PRO (R$ 49,90/mês)**: Links ilimitados, domínios customizados e analytics avançado.
- **Grace Period**: Se você cancelar, mantém o acesso até o último dia da sua renovação atual.
- **Whitelist PRO**: E-mails de parceiros/influencers recebem 365 dias de PRO automaticamente.

---

## 🛠️ Stack Tecnológica

| Camada | Tecnologia |
|--------|-----------|
| **Frontend** | [Next.js 15](https://nextjs.org) + [React 19](https://react.dev) |
| **Backend** | Next.js API Routes (Edge Runtime) |
| **Estilização** | Tailwind CSS + Lucide Icons + Sonner (toasts) |
| **Banco de Dados** | [Supabase](https://supabase.com) (PostgreSQL) |
| **Autenticação** | Supabase Auth (Email/Senha + Magic Links) |
| **Infraestrutura** | Vercel (Edge Runtime) |
| **Geolocalização** | Vercel Edge Headers (x-vercel-ip-city/region) |
| **E-mails** | Brevo (transacionais) |
| **Pagamentos** | Stripe (assinaturas) |
| **Validação** | Zod |
| **QR Code** | qrcode |

## 📡 Arquitetura da API

```
/[slug]              → Redirecionamento Público
/r/[slug]            → Página Intersticial (pixels)
/api/analytics/*      → Endpoints protegidos
/api/domains/*      → Gestão de domínios customizados
/api/gestao/*       → Painel administrativo (role: admin)
/dashboard/*        → Dashboard autenticado
/gestao/*           → Área de administrativas
```

---

## 📊 Analytics Implementados

| Endpoint | Descrição |
|----------|-----------|
| `/api/analytics/scores` | Distribuição de scores (baixo/médio/alto) |
| `/api/analytics/profile` | Perfil ICP com device, horários, canais |
| `/api/analytics/geo` | Top 5 cidades e estados |
| `/api/analytics/heatmap` | Matriz 7×24 por dia/hora |
| `/api/analytics/channels` | Ranking de canais por qualidade |
| `/api/analytics/tempo-pagina` | Tempo médio na página |

## 🗺️ Roadmap de Evolução

- [x] **Algoritmo de Score de Intenção**
- [x] **Dashboard de Analytics Visual (Heatmap/ICP)**
- [x] **Geolocalização e Rastreio UTM**
- [x] **Pixels de Conversão (Meta e Google Ads)**
- [x] **Painel Administrativo (/gestao)**
- [x] **Relatórios Públicos Compartilháveis**
- [x] **Mensagem com Contexto Automático**
- [x] **Pausar/Ativar Links**: Controle manual de disponibilidade.
- [ ] **A/B Testing**: Teste diferentes mensagens para o mesmo slug.
- [ ] **Múltiplos Destinos**: Distribuição entre membros da equipe.
- [ ] **Webhooks**: Notificações em tempo real para novos cliques.
- [ ] **Exportação CSV/PDF**: Relatórios para clientes de agências.

---

## ⚙️ Como Começar (Desenvolvimento)

1. **Instale as dependências**: `npm install`
2. **Configure o `.env.local`**: Use o `.env.example` como base.
3. **Configure o Supabase**: Execute as migrações SQL em `supabase/schema.sql`.
4. **Rode o projeto**: `npm run dev`

---

## 📄 Licença

MIT © [Michael Barnabé](https://github.com/michaebarnabe)
