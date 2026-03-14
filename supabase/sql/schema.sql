-- Supabase schema for AI Financial Wellness
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text,
  income_range text,
  financial_goal text,
  risk_level text check (risk_level in ('low', 'medium', 'high')),
  created_at timestamptz not null default now()
);

create table if not exists public.financial_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  monthly_income numeric not null default 0,
  monthly_expense numeric not null default 0,
  savings numeric not null default 0,
  credit_score integer not null default 300,
  created_at timestamptz not null default now()
);

create table if not exists public.credit_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  score integer not null,
  payment_history integer not null,
  credit_utilization integer not null,
  risk_category text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question text not null,
  response text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  message text not null,
  severity text not null check (severity in ('low', 'medium', 'high')),
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.identity_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  document_type text not null check (document_type in ('pan', 'aadhaar', 'selfie')),
  file_url text not null,
  verification_status text not null default 'pending' check (verification_status in ('pending', 'verified', 'rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_type text not null,
  target_amount numeric not null,
  current_amount numeric not null default 0,
  deadline date not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.financial_accounts enable row level security;
alter table public.credit_profiles enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.alerts enable row level security;
alter table public.identity_documents enable row level security;
alter table public.goals enable row level security;

-- Generic ownership policies
-- profiles
drop policy if exists "profiles_owner_select" on public.profiles;
create policy "profiles_owner_select" on public.profiles for select using (auth.uid() = user_id);
drop policy if exists "profiles_owner_write" on public.profiles;
create policy "profiles_owner_write" on public.profiles for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- financial_accounts
drop policy if exists "accounts_owner_select" on public.financial_accounts;
create policy "accounts_owner_select" on public.financial_accounts for select using (auth.uid() = user_id);
drop policy if exists "accounts_owner_write" on public.financial_accounts;
create policy "accounts_owner_write" on public.financial_accounts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- credit_profiles
drop policy if exists "credit_owner_select" on public.credit_profiles;
create policy "credit_owner_select" on public.credit_profiles for select using (auth.uid() = user_id);
drop policy if exists "credit_owner_write" on public.credit_profiles;
create policy "credit_owner_write" on public.credit_profiles for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ai_conversations
drop policy if exists "ai_owner_select" on public.ai_conversations;
create policy "ai_owner_select" on public.ai_conversations for select using (auth.uid() = user_id);
drop policy if exists "ai_owner_write" on public.ai_conversations;
create policy "ai_owner_write" on public.ai_conversations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- alerts
drop policy if exists "alerts_owner_select" on public.alerts;
create policy "alerts_owner_select" on public.alerts for select using (auth.uid() = user_id);
drop policy if exists "alerts_owner_write" on public.alerts;
create policy "alerts_owner_write" on public.alerts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- identity_documents
drop policy if exists "identity_owner_select" on public.identity_documents;
create policy "identity_owner_select" on public.identity_documents for select using (auth.uid() = user_id);
drop policy if exists "identity_owner_write" on public.identity_documents;
create policy "identity_owner_write" on public.identity_documents for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- goals
drop policy if exists "goals_owner_select" on public.goals;
create policy "goals_owner_select" on public.goals for select using (auth.uid() = user_id);
drop policy if exists "goals_owner_write" on public.goals;
create policy "goals_owner_write" on public.goals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Storage bucket + policies for identity docs
insert into storage.buckets (id, name, public)
values ('identity-documents', 'identity-documents', true)
on conflict (id) do nothing;

drop policy if exists "identity_bucket_read" on storage.objects;
create policy "identity_bucket_read" on storage.objects
for select to authenticated
using (bucket_id = 'identity-documents' and owner = auth.uid());

drop policy if exists "identity_bucket_write" on storage.objects;
create policy "identity_bucket_write" on storage.objects
for insert to authenticated
with check (bucket_id = 'identity-documents' and owner = auth.uid());

drop policy if exists "identity_bucket_update" on storage.objects;
create policy "identity_bucket_update" on storage.objects
for update to authenticated
using (bucket_id = 'identity-documents' and owner = auth.uid());

do $$
begin
  alter publication supabase_realtime add table public.alerts;
exception
  when duplicate_object then null;
end $$;
