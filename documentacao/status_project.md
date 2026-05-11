# 🚀 IntelLead - Status do Projeto

Este documento serve como a fonte da verdade para o estado atual do desenvolvimento, funcionalidades implementadas e marcos alcançados.

---

## 📊 Estado Atual
**Última Atualização:** 20/04/2026 (Password Recovery & Security Hardening)
**Status Global:** 🟢 Funcional / Build OK (Local & Vercel)
**Tecnologias:** Next.js 15, React 19, Tailwind CSS, Supabase (PostgreSQL), TypeScript

---

## ✅ Funcionalidades Core (Implementadas)
- [x] **Encurtamento Dinâmico:** Redirecionamento instantâneo via `/[slug]`.
- [x] **Dashboard de Links:** Listagem, criação e edição de links rastreáveis.
- [x] **Autenticação SaaS:** Login/Cadastro via Supabase Auth (Magic Links e Senha).
- [x] **QR Codes:** Geração automática de QR Codes rastreáveis para cada link.
- [x] **Página Intersticial & Pixels:** Redirecionador intermediário (`/r/[slug]`) que dispara Meta Pixel e Google Ads antes do WhatsApp.
- [x] **Painel Administrativo:** Área `/gestao` para controle de usuários e planos.
- [x] **Mensagem por Link:** Cada link tem sua própria mensagem automática.
- [x] **Mensagem com Contexto:** Mensagem enriquecida com score, cidade e origem do lead.
- [x] **Relatórios Públicos:** Link compartilhável com token seguro expirável.
- [x] **Pausar/Ativar Links:** Controle manual de tráfego por link diretamente no dashboard.
- [x] **Timezone Brasil:** Padronização definitiva para `America/Sao_Paulo` em todo o sistema (cliques, dashboards e relatórios).
- [x] **Recuperação de Senha:** Fluxo completo de "Esqueci minha senha" com integração Brevo (e-mail transacional).
- [x] **Hardening de Segurança (RLS):** Tabelas trancadas no Supabase contra acesso público, protegendo dados de leads e tokens de relatórios.
- [x] **Rebranding Global:** Transição de ZapFunil para IntelLead concluída.

---

## 🧠 Analytics Intelligence (Diferencial Competitivo)
Camada de inteligência que já está processando dados reais de cliques.

### 1. Score de Intenção do Clique (Ativo)
- **Algoritmo:** Pontuação de 0 a 100 baseada em Device (Mobile=25pts), Horários (Comercial=30pts), Frequência de IP (1º clique=25pts) e Tempo na Página (30pts).
- **Classificação:** Baixa (0-40), Média (41-70) e Alta (71-100) intenção.

### 2. Dashboard de Dados Avançados (Ativo)
- **Heatmap 24/7:** Visualização de picos de tráfego por dia e hora (timezone America/Sao_Paulo).
- **Ranking de Canais:** Identificação de origens (Instagram, Google, etc).
- **Perfil do Cliente (ICP):** Resumo automático das características dos usuários.

---

## 🚧 Em Desenvolvimento / Pausado
- [/] **Domínio Personalizado (PRO):** (~50% Concluído). Lógica de CNAME/Middleware pronta. **Decisão:** Finalizar apenas após o lançamento e validação de aceitação do MVP.
- [ ] **Múltiplos Destinos (Round Robin):** Distribuição automática de leads entre diferentes números de WhatsApp de uma equipe para um mesmo link.

---

## 🎯 Próximos Passos
- [ ] **A/B Testing:** Comparação de múltiplos destinos/mensagens para um mesmo link.
- [ ] **Exportação de Relatórios:** PDF/CSV para agências enviarem aos clientes.
- [ ] **Lógica de Webhooks:** Notificar sistemas externos em cliques de "Alta Intenção".

---

> [!TIP]
> Este documento deve ser atualizado ao final de cada grande ciclo de ajustes para manter o alinhamento total entre o desenvolvedor (IA) e o usuário.
