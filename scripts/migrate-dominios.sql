-- 1. Adicionar dominio_id na tabela links
ALTER TABLE links 
ADD COLUMN IF NOT EXISTS dominio_id UUID REFERENCES domains(id) ON DELETE SET NULL;

-- 2. Adicionar quantidade de domínios extras comprados na tabela usuarios
ALTER TABLE usuarios 
ADD COLUMN IF NOT EXISTS dominios_extras_comprados INT DEFAULT 0;

-- 3. Atualizar view se houver alguma que precise do dominio_id (opcional)
-- N/A

-- Nota: Como "links" e "domains" já existem e possuem RLS,
-- assegure-se de que a política RLS da tabela 'domains' e 'links' permitem 
-- leituras onde o user_id seja o dono, o que já deve estar correto.
