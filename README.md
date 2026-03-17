# ⚡ ZapFunil

**ZapFunil** é um SaaS de criação e rastreamento de links inteligentes para WhatsApp. Crie links personalizados, adicione múltiplos números com distribuição automática de contatos (funil), e acompanhe as estatísticas de cliques em tempo real.

---

## 🚀 Funcionalidades

- **Links inteligentes** — Crie links de WhatsApp com slug personalizado
- **Múltiplos números** — Distribua os contatos entre vários números automaticamente
- **QR Code** — QR Code gerado automaticamente para cada link
- **Estatísticas** — Rastreamento de cliques com origem, data e gráficos
- **Plano Gratuito / PRO** — Limite de 3 links no plano gratuito; links ilimitados no PRO
- **Dashboard completo** — Interface moderna para gerenciar todos os links

---

## 🛠️ Tech Stack

| Camada | Tecnologia |
|--------|-----------|
| **Frontend** | [Next.js 14](https://nextjs.org) (App Router) + TypeScript |
| **Estilização** | Tailwind CSS |
| **Banco de dados** | [Supabase](https://supabase.com) (PostgreSQL) |
| **Autenticação** | Supabase Auth (Magic Link / Email) |
| **Deploy** | [Vercel](https://vercel.com) |

---

## 📁 Estrutura do Projeto

```
zapfunil/
├── app/
│   ├── (auth)/          # Páginas de login/cadastro
│   ├── dashboard/       # Área logada
│   │   ├── links/       # CRUD de links
│   │   ├── estatisticas/# Análise de cliques
│   │   └── plano/       # Gerenciamento de assinatura
│   ├── [slug]/          # Rota pública de redirecionamento
│   └── api/             # API Routes (Next.js)
├── components/
│   ├── ui/              # Componentes base (Button, Card, Input...)
│   └── dashboard/       # Componentes específicos do dashboard
├── lib/
│   ├── auth.ts          # Helpers de autenticação
│   ├── supabase.ts      # Cliente Supabase (server/client)
│   └── utils.ts         # Utilitários gerais
└── supabase/
    └── schema.sql       # Schema completo do banco de dados
```

---

## ⚙️ Como rodar localmente

### 1. Clone o repositório

```bash
git clone https://github.com/michaebarnabe/zapfunil.git
cd zapfunil
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure as variáveis de ambiente

Copie o arquivo de exemplo e preencha com suas credenciais do Supabase:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-anon-key
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Configure o banco de dados

Execute o script em `supabase/schema.sql` no Editor SQL do seu projeto Supabase.

### 5. Inicie o servidor de desenvolvimento

```bash
npm run dev
```

Acesse: [http://localhost:3000](http://localhost:3000)

---

## 🌐 Deploy (Vercel)

1. Importe o repositório no [Vercel](https://vercel.com/new)
2. Configure as variáveis de ambiente (as mesmas do `.env.local`)
3. Faça o deploy — o Vercel detecta Next.js automaticamente

---

## 📊 Banco de Dados

O schema possui as seguintes tabelas principais:

- **`usuarios`** — Perfis dos usuários com plano (grátis/pro)
- **`links`** — Links criados pelos usuários com slug e configurações
- **`numeros`** — Números de WhatsApp associados a cada link
- **`cliques`** — Registro de cada clique com metadados (IP, referrer, data)

Consulte [`supabase/schema.sql`](./supabase/schema.sql) para o schema completo com RLS policies.

---

## 📄 Licença

MIT © [Michae Barnabé](https://github.com/michaebarnabe)
