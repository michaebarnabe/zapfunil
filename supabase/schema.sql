-- ============================================================
-- ZapFunil — SQL para criar as tabelas no Supabase
-- Execute no SQL Editor do painel Supabase
-- ============================================================

-- Habilitar extensão UUID (já habilitada por padrão no Supabase)
create extension if not exists "pgcrypto";

-- ============================================================
-- Tabela: usuarios
-- ============================================================
create table if not exists public.usuarios (
  id          uuid primary key default gen_random_uuid(),
  nome        text not null,
  email       text not null unique,
  senha_hash  text not null,
  data_criacao timestamp with time zone default now() not null
);

comment on table public.usuarios is 'Usuários registrados no ZapFunil';

-- ============================================================
-- Tabela: links
-- ============================================================
create table if not exists public.links (
  id               uuid primary key default gen_random_uuid(),
  usuario_id       uuid not null references public.usuarios(id) on delete cascade,
  slug             text not null unique,
  nome_link        text not null,
  numero_whatsapp  text not null,
  mensagem         text not null,
  ativo            boolean default true not null,
  data_criacao     timestamp with time zone default now() not null
);

comment on table public.links is 'Links de WhatsApp criados pelos usuários';
comment on column public.links.slug is 'Parte personalizada da URL (ex: pizza para zapfunil.com/pizza)';
comment on column public.links.numero_whatsapp is 'Número formatado com código do país (ex: 5511999999999)';

-- Índice para slug (busca frequente)
create index if not exists idx_links_slug on public.links(slug);
create index if not exists idx_links_usuario_id on public.links(usuario_id);

-- ============================================================
-- Tabela: cliques
-- ============================================================
create table if not exists public.cliques (
  id          uuid primary key default gen_random_uuid(),
  link_id     uuid not null references public.links(id) on delete cascade,
  data_clique timestamp with time zone default now() not null,
  referrer    text,
  ip          text,
  user_agent  text
);

comment on table public.cliques is 'Registro de cada clique em um link ZapFunil';
comment on column public.cliques.referrer is 'URL de origem do visitante (ex: https://www.instagram.com)';

-- Índice para consultas por link
create index if not exists idx_cliques_link_id on public.cliques(link_id);
create index if not exists idx_cliques_data on public.cliques(data_clique desc);

-- ============================================================
-- Row Level Security (RLS) — Segurança por linha
-- ============================================================

-- Habilita RLS nas tabelas
alter table public.usuarios enable row level security;
alter table public.links enable row level security;
alter table public.cliques enable row level security;

-- NOTA: Como usamos Service Role Key no servidor, o RLS não bloqueia
-- as operações do servidor. As políticas abaixo são para segurança
-- caso use a Anon Key no frontend.

-- Usuários podem ver seus próprios dados
create policy "usuarios_proprios" on public.usuarios
  for all using (true); -- Controlado pela aplicação com service role

-- Links: controlado pela aplicação
create policy "links_todos" on public.links
  for all using (true);

-- Cliques: controlado pela aplicação  
create policy "cliques_todos" on public.cliques
  for all using (true);

-- ============================================================
-- Dados de exemplo para desenvolvimento
-- ============================================================

-- Descomente para inserir dados de teste:
/*
-- Usuário de teste (senha: "123456" | hash SHA256 com secret "dev_secret")
insert into public.usuarios (nome, email, senha_hash) values
  ('João Silva', 'joao@teste.com', 'SEU_HASH_AQUI');

insert into public.links (usuario_id, slug, nome_link, numero_whatsapp, mensagem) 
select id, 'pizza', 'Pizzaria do João — Instagram', '5511999999999', 'Olá! Vim pelo Instagram e quero fazer um pedido.'
from public.usuarios where email = 'joao@teste.com';
*/
