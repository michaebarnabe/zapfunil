# 🏗️ Arquitetura Técnica: IntelLead

## 🛠️ Stack Tecnológica
- **Frontend/Backend:** [Next.js 15+](https://nextjs.org/) (App Router)
- **Estilização:** Vanilla CSS / Tailwind CSS (Utilizado em componentes UI)
- **Banco de Dados:** [Supabase](https://supabase.com/) (PostgreSQL + Row Level Security)
- **Autenticação:** Custom Session Logic (Baseada em Cookies HttpOnly + Base64 Payload)
- **E-mails Transacionais:** [Brevo](https://www.brevo.com/) (SDK v5)

## 🗄️ Estrutura de Dados (Principais Tabelas)
- `usuarios`: Perfis, níveis de acesso (admin, user, estratégico), planos e tokens de recuperação.
- `links`: Mapeamento de slugs únicos para destinos de WhatsApp.
- `cliques`: Logs de acessos com tracking de UTMs, IP (hashed), geolocalização e User-Agent.
- `whitelist_pro`: Lista de e-mails autorizados para upgrade automático de plano.

## 🔒 Segurança e Autenticação
- **Sessões:** Gerenciadas via cookies `httpOnly`, `secure` e `sameSite: lax`.
- **Proteção de Rotas:** Middleware centralizado para controle de acesso às áreas `/dashboard`, `/admin` e `/gestao`.
- **Validação:** Uso extensivo de **Zod** para garantir a integridade dos dados em todas as APIs.

## 📡 Integrações
- **Brevo:** Automação de e-mails para boas-vindas, recuperação de senha e alertas de segurança.

---
*Documento Técnico - Versão 1.1 (Sincronizado com Codebase)*
