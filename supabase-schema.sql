-- ============================================================
-- Life Dashboard — Supabase Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ── Profiles ────────────────────────────────────────────────
create table if not exists public.profiles (
    id          uuid primary key references auth.users(id) on delete cascade,
    name        text not null default '',
    avatar_url  text,
    accent_color text not null default '#06b6d4',
    created_at  timestamptz not null default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
    insert into public.profiles (id, name)
    values (
        new.id,
        coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1))
    )
    on conflict (id) do nothing;
    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute procedure public.handle_new_user();

-- ── Day Data ─────────────────────────────────────────────────
create table if not exists public.day_data (
    id          uuid primary key default uuid_generate_v4(),
    user_id     uuid not null references auth.users(id) on delete cascade,
    date        date not null,
    data        jsonb not null default '{}',
    created_at  timestamptz not null default now(),
    updated_at  timestamptz not null default now(),
    unique(user_id, date)
);

-- Index for fast user+date lookups
create index if not exists idx_day_data_user_date on public.day_data(user_id, date);

-- ── Row Level Security ───────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.day_data  enable row level security;

-- Profiles: users can only read/write their own
create policy "profiles_select_own" on public.profiles
    for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles
    for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
    for update using (auth.uid() = id);

-- Day data: users can only read/write their own
create policy "day_data_select_own" on public.day_data
    for select using (auth.uid() = user_id);
create policy "day_data_insert_own" on public.day_data
    for insert with check (auth.uid() = user_id);
create policy "day_data_update_own" on public.day_data
    for update using (auth.uid() = user_id);
create policy "day_data_delete_own" on public.day_data
    for delete using (auth.uid() = user_id);

-- ── User Store (books, hobbies, gamification, etc.) ──────────
create table if not exists public.user_store (
    id          uuid primary key default uuid_generate_v4(),
    user_id     uuid not null references auth.users(id) on delete cascade,
    key         text not null,
    value       jsonb not null default '{}',
    updated_at  timestamptz not null default now(),
    unique(user_id, key)
);

create index if not exists idx_user_store_user_key on public.user_store(user_id, key);

alter table public.user_store enable row level security;

create policy "user_store_select_own" on public.user_store
    for select using (auth.uid() = user_id);
create policy "user_store_insert_own" on public.user_store
    for insert with check (auth.uid() = user_id);
create policy "user_store_update_own" on public.user_store
    for update using (auth.uid() = user_id);
create policy "user_store_delete_own" on public.user_store
    for delete using (auth.uid() = user_id);
