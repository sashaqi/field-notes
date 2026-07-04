-- Run this once in the Supabase SQL editor for your project.

create extension if not exists "pgcrypto";

create table if not exists cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date text not null,
  raw text,
  observation text not null,
  insight text not null,
  tags text[] not null default '{}',
  mechanism text,
  confidence text,
  reflection_prompt text,
  created_at timestamptz not null default now()
);

create table if not exists digests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date text not null,
  summary text not null,
  supporting_ids uuid[] not null default '{}',
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists cards_user_id_idx on cards(user_id);
create index if not exists digests_user_id_idx on digests(user_id);

alter table cards enable row level security;
alter table digests enable row level security;

-- Each user can only see, insert, and delete their own rows.
create policy "select own cards" on cards for select using (auth.uid() = user_id);
create policy "insert own cards" on cards for insert with check (auth.uid() = user_id);
create policy "delete own cards" on cards for delete using (auth.uid() = user_id);

create policy "select own digests" on digests for select using (auth.uid() = user_id);
create policy "insert own digests" on digests for insert with check (auth.uid() = user_id);
create policy "delete own digests" on digests for delete using (auth.uid() = user_id);
