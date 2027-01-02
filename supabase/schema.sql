-- Pode ser corrido mais do que uma vez: só acrescenta o que falta e não apaga dados.
create table if not exists activities(user_id uuid not null default auth.uid() references auth.users on delete cascade,
 id text not null, date date not null, sport text not null, name text,
 minutes numeric not null, moving numeric, km numeric, hr int, indoor boolean not null default false, zones jsonb, note text,
 primary key(user_id,id));
create table if not exists daily(user_id uuid not null default auth.uid() references auth.users on delete cascade,
 date date not null, hrv numeric, hrv_week numeric, hrv_status text, vo2 numeric, rhr int, sleep_h numeric, sleep_score int,
 deep_h numeric, rem_h numeric, light_h numeric, stress int, bb_high int, bb_low int,
 primary key(user_id,date));
create table if not exists plan(user_id uuid not null default auth.uid() references auth.users on delete cascade,
 id uuid not null default gen_random_uuid(), date date not null, sport text not null, minutes numeric not null, title text,
 skip boolean not null default false, km numeric, steps jsonb, primary key(user_id,id));
create table if not exists races(user_id uuid not null default auth.uid() references auth.users on delete cascade,
 id text not null, date date not null, name text not null, info text, choice text, primary key(user_id,id));
create table if not exists settings(user_id uuid primary key default auth.uid() references auth.users on delete cascade,
 age int, hrmax int, lthr int, tpace int);

create table if not exists results(id bigint generated always as identity primary key, user_id uuid not null default auth.uid() references auth.users on delete cascade,
 name text not null, date date not null, time text not null, position text);

-- Ficha do atleta, preenchida pela sincronização com o Garmin
create table if not exists athlete(user_id uuid primary key default auth.uid() references auth.users on delete cascade,
 full_name text, birth_date date, height_cm numeric, weight_kg numeric, fitness_age numeric, updated_at timestamptz not null default now());

-- Como o atleta se sente em cada dia
create table if not exists checkin(user_id uuid not null default auth.uid() references auth.users on delete cascade,
 date date not null, fatigue int, work_stress int, pain text, note text, primary key(user_id,date));
alter table activities add column if not exists max_hr int, add column if not exists power numeric, add column if not exists cadence numeric;
alter table daily add column if not exists weight numeric;
alter table races add column if not exists priority text;
alter table settings add column if not exists gear jsonb, add column if not exists tests jsonb;
alter table settings add column if not exists race_zones jsonb;
alter table settings add column if not exists licence text;
alter table settings add column if not exists goal text, add column if not exists train_days int, add column if not exists session_min int, add column if not exists injuries text;

-- Colunas juntas depois da primeira versão
alter table settings add column if not exists name text, add column if not exists weight numeric;
alter table activities add column if not exists name text, add column if not exists moving numeric, add column if not exists km numeric,
 add column if not exists hr int, add column if not exists indoor boolean not null default false, add column if not exists zones jsonb, add column if not exists note text;
alter table daily add column if not exists hrv numeric, add column if not exists hrv_week numeric, add column if not exists hrv_status text,
 add column if not exists vo2 numeric, add column if not exists rhr int, add column if not exists sleep_h numeric, add column if not exists sleep_score int,
 add column if not exists deep_h numeric, add column if not exists rem_h numeric, add column if not exists light_h numeric,
 add column if not exists stress int, add column if not exists bb_high int, add column if not exists bb_low int;
alter table plan add column if not exists title text, add column if not exists skip boolean not null default false,
 add column if not exists km numeric, add column if not exists steps jsonb;
alter table races add column if not exists info text, add column if not exists choice text;
alter table settings add column if not exists hrmax int, add column if not exists lthr int, add column if not exists tpace int;
-- sem valores inventados: o que o atleta não preencheu fica em branco
alter table settings alter column lthr drop default, alter column tpace drop default, alter column age drop default, alter column age drop not null;

-- Zonas de natação e bicicleta, e parciais do balanço depois da prova
alter table settings add column if not exists css int, add column if not exists ftp int, add column if not exists lthr_bike int;
alter table results add column if not exists splits jsonb;

do $$ declare t text; begin
 foreach t in array array['activities','daily','plan','races','settings','results','athlete','checkin'] loop
  execute format('alter table %I enable row level security',t);
  if not exists(select 1 from pg_policies where schemaname='public' and tablename=t and policyname='own') then
  execute format('create policy own on %I for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())',t);
  end if;
  execute format('grant select,insert,update,delete on %I to authenticated, service_role',t);
 end loop;
end $$;

-- Chaves do Garmin: cada utilizador grava a sua, mas ninguém a consegue voltar a ler pela página.
create table if not exists garmin_keys(user_id uuid primary key references auth.users on delete cascade,
 api_key text not null, updated_at timestamptz not null default now(), last_sync timestamptz, last_error text);
alter table garmin_keys enable row level security;
revoke all on garmin_keys from anon, authenticated;
grant select, update on garmin_keys to service_role;

create or replace function set_garmin_key(k text) returns void language plpgsql security definer set search_path = public as $$
begin
 if auth.uid() is null then raise exception 'sem sessão'; end if;
 if coalesce(trim(k),'') = '' then delete from garmin_keys where user_id = auth.uid(); return; end if;
 insert into garmin_keys(user_id, api_key) values (auth.uid(), trim(k))
 on conflict (user_id) do update set api_key = excluded.api_key, updated_at = now(), last_sync = null, last_error = null;
end $$;

create or replace function garmin_status() returns table(saved_at timestamptz, last_sync timestamptz, last_error text)
language sql security definer set search_path = public stable as $$
 select updated_at, last_sync, last_error from garmin_keys where user_id = auth.uid() $$;

revoke execute on function set_garmin_key(text), garmin_status() from public, anon;
grant execute on function set_garmin_key(text), garmin_status() to authenticated;

-- O email identifica a conta e não se altera (a página não o permite; isto impede-o também pela API).
create or replace function keep_account_email() returns trigger language plpgsql set search_path = public as $$
begin
 raise exception 'O email da conta não pode ser alterado';
end $$;
drop trigger if exists keep_account_email on auth.users;
create trigger keep_account_email before update of email, email_change on auth.users for each row
 when ((old.email is not null and new.email is distinct from old.email)
  or (coalesce(new.email_change,'') <> '' and new.email_change is distinct from old.email_change))
 execute function keep_account_email();

-- Sugestões de melhoria. Cada um vê as suas; o administrador (a primeira conta criada) vê todas e marca as feitas.
create table if not exists admins(user_id uuid primary key references auth.users on delete cascade);
alter table admins enable row level security;
revoke all on admins from anon, authenticated;
insert into admins(user_id) select id from auth.users where not exists(select 1 from admins) order by created_at limit 1;
create or replace function is_admin() returns boolean language sql security definer set search_path = public stable as $$
 select exists(select 1 from admins where user_id = auth.uid()) $$;
revoke execute on function is_admin() from public, anon;
grant execute on function is_admin() to authenticated;

create table if not exists ideas(id bigint generated always as identity primary key,
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 body text not null check (char_length(body) between 1 and 1000),
 done boolean not null default false, created_at timestamptz not null default now());
alter table ideas enable row level security;
revoke all on ideas from anon, authenticated;
grant select, insert, delete on ideas to authenticated;
grant update (done) on ideas to authenticated;
grant select, insert, update, delete on ideas to service_role;
drop policy if exists ideas_read on ideas;
create policy ideas_read on ideas for select to authenticated using (user_id = auth.uid() or is_admin());
drop policy if exists ideas_add on ideas;
create policy ideas_add on ideas for insert to authenticated with check (user_id = auth.uid() and not done);
drop policy if exists ideas_mark on ideas;
create policy ideas_mark on ideas for update to authenticated using (is_admin()) with check (is_admin());
drop policy if exists ideas_remove on ideas;
create policy ideas_remove on ideas for delete to authenticated using (user_id = auth.uid() or is_admin());
