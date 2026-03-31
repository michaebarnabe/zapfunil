# 🚀 ZapFunil - Status do Projeto

Este documento serve como a fonte da verdade para o estado atual do desenvolvimento, funcionalidades implementadas e marcos alcançados.

---

## 📊 Estado Atual
**Última Atualização:** 30/03/2026 (Fix Deploy Vercel)
**Status Global:** 🟢 Funcional / Build OK (Local & Vercel)
**Tecnologias:** Next.js, Tailwind CSS, Supabase (PostgreSQL), TypeScript

---

## ✅ Funcionalidades Core (Implementadas)
- [x] **Encurtamento Dinâmico:** Redirecionamento instantâneo via `/[slug]`.
- [x] **Dashboard de Links:** Listagem, criação e edição de links rastreáveis.
- [x] **Autenticação SaaS:** Login/Cadastro via Supabase Auth (Magic Links e Senha).
- [x] **QR Codes:** Geração automática de QR Codes rastreáveis para cada link.
- [x] **Domínio Personalizado (PRO):** Configure seu próprio domínio (ex: link.suaempresa.com) via CNAME. Inclui tutorial passo a passo e suporte especializado. Limite de 5 domínios por usuário PRO.

---

## 🧠 Analytics Intelligence (Última Grande Atualização)
Implementamos uma camada de inteligência de dados para transformar cliques em insights acionáveis.

### 1. Score de Intenção do Clique
- **Algoritmo de Qualidade:** Score de 0 a 100 baseado em comportamento (Device, Horário, Recorrência de IP).
- **Tempo na Página:** Tracking de retenção do usuário antes da ação (`tempo_pagina`).
- **Classificação:** Leads segmentados em Alta, Média e Baixa intenção.

### 2. Dashboard de Dados Avançados
- **Heatmap 24/7:** Visualização de picos de tráfego por dia e hora.
- **Ranking de Canais:** Identificação das melhores fontes de tráfego (Direct, Social, Search).
- **Perfil do Cliente Ideal (ICP):** Resumo automático das características dos usuários que mais interagem.
- **Alertas em Tempo Real:** Monitoramento de picos de tráfego e anomalias.

---

## 🏗️ Estrutura Técnica Recente
- **Caminho das APIs:** `app/api/analytics/...`
- **Componentes de UI:** `components/analytics/` (Cards: Heatmap, Score, Canais, Perfil).
- **Lógica de Dados:** `lib/analytics/` (Módulos isolados para cada métrica).
- **Domínios Personalizados:** `app/api/domains/...`, `app/dashboard/dominios/`, `components/domains/tutorial-cname.tsx`

---

## 🎯 Próximos Passos (Roadmap sugerido)
- [ ] **A/B Testing:** Comparação de múltiplos destinos para um mesmo link.
- [ ] **Retargeting Pixels:** Integração facilitada com Facebook/Google Pixels.
- [ ] **Exportação de Relatórios:** PDF/CSV customizados para clientes.
- [ ] **Integração com WhatsApp:** Lógica para iniciar conversa já com contexto do score.

---

> [!TIP]
> Este documento deve ser atualizado ao final de cada grande ciclo de ajustes para manter o alinhamento total entre o desenvolvedor (IA) e o usuário.
