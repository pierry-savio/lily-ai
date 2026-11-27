-- =====================================================================
-- LILY AI - Schema do banco (Supabase > SQL Editor > New query > Run)
-- Pode ser executado mais de uma vez sem erro.
-- =====================================================================

-- ---------- TABELAS ----------

-- Chave Groq de cada usuário
create table if not exists public.user_secrets (
  user_id  uuid primary key references auth.users(id) on delete cascade,
  groq_key text not null
);

-- Conversas (uma linha por conversa)
create table if not exists public.conversations (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title      text not null default 'Nova conversa',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Mensagens (várias por conversa)
create table if not exists public.messages (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  role            text not null check (role in ('user', 'assistant')),
  content         text not null,
  created_at      timestamptz not null default now()
);

-- Índices para as consultas do app
create index if not exists conversations_user_updated_idx
  on public.conversations (user_id, updated_at desc);
create index if not exists messages_conversation_created_idx
  on public.messages (conversation_id, created_at);

-- ---------- PERMISSÕES: libera as tabelas para usuários logados na API ----------
-- Sem isso a API responde 403 (permission denied), mesmo com o RLS correto.

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.user_secrets  to authenticated;
grant select, insert, update, delete on public.conversations to authenticated;
grant select, insert, update, delete on public.messages      to authenticated;

-- ---------- RLS: cada usuário só acessa o que é dele ----------

alter table public.user_secrets  enable row level security;
alter table public.conversations enable row level security;
alter table public.messages      enable row level security;

drop policy if exists "own secrets" on public.user_secrets;
create policy "own secrets" on public.user_secrets
  for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "own conversations" on public.conversations;
create policy "own conversations" on public.conversations
  for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "own messages" on public.messages;
create policy "own messages" on public.messages
  for all
  using (exists (
    select 1 from public.conversations c
    where c.id = conversation_id and c.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.conversations c
    where c.id = conversation_id and c.user_id = auth.uid()
  ));

-- ---------- OPCIONAL: profiles + trigger ----------
-- Você já tem isso funcionando no seu projeto. Só use se ainda NÃO tiver
-- (rodar com outro trigger já existente pode duplicar o insert).
--
-- create table if not exists public.profiles (
--   id uuid primary key references auth.users(id) on delete cascade,
--   nome text not null,
--   created_at timestamptz not null default now()
-- );
--
-- create or replace function public.handle_new_user()
-- returns trigger language plpgsql security definer set search_path = public as $$
-- begin
--   insert into public.profiles (id, nome)
--   values (new.id, coalesce(new.raw_user_meta_data->>'nome', 'Sem nome'))
--   on conflict (id) do nothing;
--   return new;
-- end;
-- $$;
--
-- drop trigger if exists on_auth_user_created on auth.users;
-- create trigger on_auth_user_created
--   after insert on auth.users
--   for each row execute function public.handle_new_user();
