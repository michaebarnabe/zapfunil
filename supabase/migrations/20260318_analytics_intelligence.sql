-- ============================================================
-- Migration: analytics_intelligence
-- Adiciona campos para Score de Intenção e Analytics avançado
-- na tabela cliques
-- ============================================================

ALTER TABLE public.cliques
  ADD COLUMN IF NOT EXISTS device_type     text CHECK (device_type IN ('mobile', 'tablet', 'desktop')),
  ADD COLUMN IF NOT EXISTS tempo_pagina    integer,         -- segundos na página (enviado pelo frontend)
  ADD COLUMN IF NOT EXISTS intention_score integer CHECK (intention_score >= 0 AND intention_score <= 100),
  ADD COLUMN IF NOT EXISTS cliques_ip_count integer DEFAULT 1;  -- contagem de cliques do mesmo IP no link

COMMENT ON COLUMN public.cliques.device_type     IS 'Tipo de dispositivo detectado pelo user-agent';
COMMENT ON COLUMN public.cliques.tempo_pagina    IS 'Segundos que o visitante ficou na página antes de clicar';
COMMENT ON COLUMN public.cliques.intention_score IS 'Score de intenção de 0 a 100 calculado no momento do clique';
COMMENT ON COLUMN public.cliques.cliques_ip_count IS 'Quantas vezes este IP já clicou neste link antes (inclusive este)';

-- Índices para queries de analytics
CREATE INDEX IF NOT EXISTS idx_cliques_score      ON public.cliques(intention_score);
CREATE INDEX IF NOT EXISTS idx_cliques_device     ON public.cliques(device_type);
CREATE INDEX IF NOT EXISTS idx_cliques_link_data  ON public.cliques(link_id, data_clique DESC);
