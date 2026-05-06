# ⚡ ZapFunil

**ZapFunil** não é apenas um encurtador de links; é uma plataforma de **Analytics Intelligence** para WhatsApp. Transformamos cliques em dados acionáveis, ajudando empresas a entenderem o comportamento, a intenção e a qualidade do tráfego que chega ao seu time de vendas.

---

## 🚀 Funcionalidades Geniais

### 🧠 Analytics Intelligence
Nossa inteligência transforma dados brutos em insights estratégicos:
- **Intention Score (0-100)**: Algoritmo próprio que mede a qualidade do lead baseado em comportamento, dispositivo e recorrência.
- **Geolocalização em Tempo Real**: Saiba a Cidade e Estado de cada clique capturado automaticamente.
- **Rastreio Granular de UTMs**: Identificação precisa da origem (Source, Medium, Campaign, Content, Term).
- **Heatmap 24/7**: Visualize os picos de tráfego por dia e hora para otimizar suas campanhas.
- **Perfil do Cliente (ICP)**: Resumo automático do perfil técnico e comportamental dos seus usuários.
- **Visitantes Únicos vs Cliques**: Diferenciação entre curiosidade e real intenção de compra.

### 🔗 Gestão de Links & Performance
- **Redirecionamento Inteligente**: Links ultra-rápidos com slugs personalizados.
- **Múltiplos Destinos**: (Roadmap) Distribuição de leads entre membros da equipe.
- **QR Codes Inteligentes**: Gerados automaticamente com rastreio de origem.
- **Pixels de Conversão (Meta & Google)**: Disparo de eventos de Lead e Conversion com sistema de **Handshake Real** para validação de IDs.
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
- [x] **Geolocalização e Rastreio UTM**
- [x] **Pixels de Conversão (Meta e Google Ads)**
- [ ] **A/B Testing**: Teste diferentes mensagens para o mesmo slug.

---

## ⚙️ Como Começar (Desenvolvimento)

1. **Instale as dependências**: `npm install`
2. **Configure o `.env.local`**: Use o `.env.example` como base.
3. **Configure o Supabase**: Execute as migrações SQL em `supabase/schema.sql`.
4. **Rode o projeto**: `npm run dev`

---

## 📄 Licença

MIT © [Michael Barnabé](https://github.com/michaebarnabe)
