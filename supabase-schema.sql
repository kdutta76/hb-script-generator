-- Run this in your Supabase SQL Editor (Dashboard → SQL Editor → New query)

-- ── Profiles table ──────────────────────────────────────────────────────────
create table if not exists profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text,
  plan text not null default 'free',           -- 'free' | 'pro'
  scripts_used integer not null default 0,
  anthropic_api_key text,                       -- encrypted at rest by Supabase
  stripe_customer_id text,
  stripe_payment_id text,
  upgraded_at timestamptz,
  created_at timestamptz default now()
);

-- ── Script history ────────────────────────────────────────────────────────────
create table if not exists script_history (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  hook_text text,
  hook_type text,
  template text,
  topic text,
  script text,
  created_at timestamptz default now()
);

-- ── Row Level Security ────────────────────────────────────────────────────────
alter table profiles enable row level security;
alter table script_history enable row level security;

-- Users can only see their own profile
create policy "Users can view own profile"
  on profiles for select using (auth.uid() = id);

create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);

-- Users can only see their own history
create policy "Users can view own history"
  on script_history for select using (auth.uid() = user_id);

create policy "Users can insert own history"
  on script_history for insert with check (auth.uid() = user_id);

-- Service role bypass (for backend)
-- The backend uses service_role_key which bypasses RLS automatically

-- ── Auto-create profile on signup ─────────────────────────────────────────────
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();
