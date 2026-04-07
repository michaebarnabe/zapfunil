# ⚡ ZapFunil

**ZapFunil** não é apenas um encurtador de links; é uma plataforma de **Analytics Intelligence** para WhatsApp. Transformamos cliques em dados acionáveis, ajudando empresas a entenderem o comportamento, a intenção e a qualidade do tráfego que chega ao seu time de vendas.

---

## 🚀 Funcionalidades Geniais

### 🧠 Analytics Intelligence
Nossa inteligência transforma dados brutos em insights estratégicos:
- **Intention Score (0-100)**: Algoritmo próprio que mede a qualidade do lead baseado em comportamento, dispositivo e recorrência.
- **Heatmap 24/7**: Visualize os picos de tráfego por dia e hora para otimizar suas campanhas.
- **Ranking de Canais**: Identificação precisa da origem do tráfego (Direct, Social, Search).
- **Perfil do Cliente (ICP)**: Resumo automático do perfil técnico e comportamental dos seus usuários.

### 🔗 Gestão de Links & Performance
- **Redirecionamento Inteligente**: Links ultra-rápidos com slugs personalizados.
- **Múltiplos Destinos**: (Roadmap) Distribuição de leads entre membros da equipe.
- **QR Codes Inteligentes**: Gerados automaticamente com rastreio de origem.
- **Custom Domains (PRO)**: Use o seu próprio domínio (ex: `link.suaempresa.com.br`) via configuração CNAME/TXT ou Cloudflare.

---

## 💰 Modelo SaaS (Trial/PRO)

O ZapFunil opera em um sistema de assinatura simplificado:
- **Trial PRO (3 dias)**: Acesso total a todas as ferramentas de inteligência logo no cadastro.
- **Plano Único PRO**: Links ilimitados, domínios customizados e analytics avançado por um preço fixo.
- **Grace Period**: Se você cancelar, mantém o acesso até o último dia da sua renovação atual.

---

## 🛠️ Stack Tecnológica

| Camada | Tecnologia |
|--------|-----------|
| **Frontend** | [Next.js 15](https://nextjs.org) + [React 19](https://react.dev) |
| **Estilização** | Tailwind CSS + Lucide Icons |
| **Banco de Dados** | [Supabase](https://supabase.com) (PostgreSQL) |
| **Autenticação** | Supabase Auth (Email & Senha / Magic Links) |
| **Infraestrutura** | Vercel (Edge Functions) |

---

## 🗺️ Roadmap de Evolução

- [x] **Algoritmo de Score de Intenção**
- [x] **Dashboard de Analytics Visual (Heatmap/ICP)**
- [ ] **Integração Cloudflare Workers**: Proxy ultra-rápido para domínios de clientes.
- [ ] **A/B Testing**: Teste diferentes mensagens para o mesmo slug.
- [ ] **WhatsApp Contextual**: Iniciar conversas com o score do lead já visível.
- [ ] **Pixels de Retargeting**: Integração nativa com Facebook e Google Pixels.

---

## ⚙️ Como Começar (Desenvolvimento)

1. **Instale as dependências**: `npm install`
2. **Configure o `.env.local`**: Use o `.env.example` como base.
3. **Configure o Supabase**: Execute as migrações SQL em `supabase/schema.sql`.
4. **Rode o projeto**: `npm run dev`

---

## 📄 Licença

MIT © [Michael Barnabé](https://github.com/michaebarnabe)
