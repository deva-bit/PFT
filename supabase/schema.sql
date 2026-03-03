create extension if not exists pgcrypto;

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz default now()
);

create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('income', 'expense')),
  category text not null,
  amount numeric(12,2) not null check (amount >= 0),
  txn_date date not null default current_date,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists savings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount numeric(12,2) not null check (amount >= 0),
  snapshot_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists investments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  amount_invested numeric(12,2) not null check (amount_invested >= 0),
  current_value numeric(12,2) not null check (current_value >= 0),
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  target_amount numeric(12,2) not null check (target_amount > 0),
  current_amount numeric(12,2) not null default 0 check (current_amount >= 0),
  target_date date,
  status text not null default 'active' check (status in ('active', 'completed', 'paused')),
  created_at timestamptz not null default now()
);

create index if not exists idx_transactions_user_date on transactions(user_id, txn_date desc);
create index if not exists idx_savings_user_date on savings(user_id, snapshot_date desc);
create index if not exists idx_investments_user_date on investments(user_id, updated_at desc);
create index if not exists idx_goals_user_date on goals(user_id, created_at desc);
