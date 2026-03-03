alter table profiles enable row level security;
alter table transactions enable row level security;
alter table savings enable row level security;
alter table investments enable row level security;
alter table goals enable row level security;

drop policy if exists profile_select_own on profiles;
create policy profile_select_own on profiles
for select using (id = auth.uid());

drop policy if exists profile_insert_own on profiles;
create policy profile_insert_own on profiles
for insert with check (id = auth.uid());

drop policy if exists profile_update_own on profiles;
create policy profile_update_own on profiles
for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists transactions_select_own on transactions;
create policy transactions_select_own on transactions
for select using (user_id = auth.uid());

drop policy if exists transactions_insert_own on transactions;
create policy transactions_insert_own on transactions
for insert with check (user_id = auth.uid());

drop policy if exists transactions_update_own on transactions;
create policy transactions_update_own on transactions
for update using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists transactions_delete_own on transactions;
create policy transactions_delete_own on transactions
for delete using (user_id = auth.uid());

drop policy if exists savings_select_own on savings;
create policy savings_select_own on savings
for select using (user_id = auth.uid());

drop policy if exists savings_insert_own on savings;
create policy savings_insert_own on savings
for insert with check (user_id = auth.uid());

drop policy if exists savings_update_own on savings;
create policy savings_update_own on savings
for update using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists savings_delete_own on savings;
create policy savings_delete_own on savings
for delete using (user_id = auth.uid());

drop policy if exists investments_select_own on investments;
create policy investments_select_own on investments
for select using (user_id = auth.uid());

drop policy if exists investments_insert_own on investments;
create policy investments_insert_own on investments
for insert with check (user_id = auth.uid());

drop policy if exists investments_update_own on investments;
create policy investments_update_own on investments
for update using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists investments_delete_own on investments;
create policy investments_delete_own on investments
for delete using (user_id = auth.uid());

drop policy if exists goals_select_own on goals;
create policy goals_select_own on goals
for select using (user_id = auth.uid());

drop policy if exists goals_insert_own on goals;
create policy goals_insert_own on goals
for insert with check (user_id = auth.uid());

drop policy if exists goals_update_own on goals;
create policy goals_update_own on goals
for update using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists goals_delete_own on goals;
create policy goals_delete_own on goals
for delete using (user_id = auth.uid());
