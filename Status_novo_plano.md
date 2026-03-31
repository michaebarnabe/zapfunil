# Status: Refinamento de Assinatura e Trial ✅

## Visão Geral
O sistema foi migrado para um modelo binário de acesso (Trial ou PRO), eliminando o conceito de "plano grátis com limites" e implementando períodos de graça para cancelamentos de assinaturas pagas.

---

## Regras de Negócio Implementadas

| Status | Plano Exibido | Condição | Comportamento |
|--------|---------------|-----------|---------------|
| Trial Ativo | **ZapFunil PRO - Trial** | < 14 dias de cadastro | Acesso total. Sem botão de cancelar. |
| PRO Ativo | **ZapFunil PRO** | Assinatura paga ativa | Acesso total. Renovação automática de 30 dias. |
| Cancelamento Agendado | **ZapFunil PRO** | Cancelou assinatura paga | Acesso total até o fim do ciclo de 30 dias. |
| Acesso Expirado | **Acesso Expirado** | Trial/PRO vencido | Dashboard bloqueado. Redireciona para upgrade. |

### Mudanças Críticas
1. **Fim do Limite de 3 Links**: O sistema não limita mais a quantidade de links. O acesso agora é por **período**, não por volume.
2. **Período de Graça pós-Cancelamento**: Assinantes PRO que cancelam agora mantêm o acesso até o dia exato em que completaria 30 dias da última renovação.
3. **Comunicação Unificada**: Todas as referências a "Plano Grátis" e "3 links" foram removidas da Landing Page, Cadastro e Dashboard.
4. **Preço Único**: O valor promocional de **R$ 39,90/mês** foi oficializado como o "Plano Único PRO".

---

## Detalhes Técnicos

1. **PostgreSQL**: Adicionadas colunas `pro_expires_at` e `cancela_ao_final` na tabela `usuarios`.
2. **API `/api/auth/cancelar`**: Não bloqueia mais o acesso imediatamente; apenas agenda o término da renovação.
3. **API `/api/links`**: Removida a trava de 3 links no backend.
4. **UI Dynamic Countdown**: A página de planos agora calcula e exibe dinamicamente os dias restantes tanto do Trial quanto do Grace Period do PRO.

---

## Histórico
- **31/03/2026**: Implementação do Grace Period, remoção dos limites de 3 links e limpeza total de referências a plano grátis. Sistema 100% alinhado ao modelo Trial/PRO.
---

## ??? Dom�nios Personalizados (PRO/TRIAL)

- **Roteamento Inteligente:** Suporta m�ltiplos dom�nios via middleware rewrite para /api/redirect.
- **Seguran�a de Acesso:** O redirecionamento � interrompido imediatamente se o plano (ou Trial) do propriet�rio expirar.
- **Configura��o Guiada:** Interface de tutorial DNS premiun com blocos de c�digo e bot�es de c�pia.
- **Verifica��o DNS:** Integra��o com dns.resolveTxt para validar a propriedade do dom�nio em tempo real.
