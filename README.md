# Personal Finance Tracker (Multi-User)

A modern, free-to-run personal finance tracker for:
- Savings
- Investments
- Expenses
- Goals

This project supports unlimited users with strict per-user data isolation using Supabase Auth + PostgreSQL RLS.

## Stack
- React + Vite
- Supabase Auth + PostgreSQL
- CSS custom UI (responsive, mobile-friendly)

## 1. Run locally
```bash
npm install
cp .env.example .env
# update .env with your Supabase URL + anon key
npm run dev
```

## 2. Supabase setup
1. Create a Supabase project (free tier).
2. In Supabase SQL Editor, run scripts in this order:
- `supabase/schema.sql`
- `supabase/rls.sql`
- `supabase/triggers.sql`
3. In Authentication settings:
- Enable Email/Password sign-in
- Enable email confirmation (recommended)

## 3. Security model
- Every finance row stores `user_id`.
- RLS policies enforce `user_id = auth.uid()`.
- Users cannot read/update/delete other users' rows.
- Use only `anon` key in frontend; never expose `service_role` key.

## 4. Free deployment
- Deploy on Vercel (free)
- Add environment variables in Vercel:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`

## 5. Weekly workflow
1. Log in
2. Add weekly expense update
3. Add savings snapshot
4. Update investments and goals
5. Review dashboard cards

## Multi-user verification
- Create 2+ accounts.
- Add data in account A.
- Log in with account B.
- Confirm account B cannot view account A data.
