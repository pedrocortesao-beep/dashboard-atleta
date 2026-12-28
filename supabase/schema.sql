create table activities(user_id uuid not null default auth.uid() references auth.users on delete cascade,
 id text not null, date date not null, sport text not null, name text,
 minutes numeric not null, moving numeric, km numeric, hr int, indoor boolean not null default false, zones jsonb, note text,
 primary key(user_id,id));
create table daily(user_id uuid not null default auth.uid() references auth.users on delete cascade,
 date date not null, hrv numeric, hrv_week numeric, hrv_status text, vo2 numeric, rhr int, sleep_h numeric, sleep_score int,
 deep_h numeric, rem_h numeric, light_h numeric, stress int, bb_high int, bb_low int,
 primary key(user_id,date));
create table plan(user_id uuid not null default auth.uid() references auth.users on delete cascade,
 id uuid not null default gen_random_uuid(), date date not null, sport text not null, minutes numeric not null, title text,
 skip boolean not null default false, km numeric, steps jsonb, primary key(user_id,id));
create table races(user_id uuid not null default auth.uid() references auth.users on delete cascade,
 id text not null, date date not null, name text not null, info text, choice text, primary key(user_id,id));
create table settings(user_id uuid primary key default auth.uid() references auth.users on delete cascade,
 age int not null default 40, hrmax int, lthr int default 165, tpace int default 300);

create table results(id bigint generated always as identity primary key, user_id uuid not null default auth.uid() references auth.users on delete cascade,
 name text not null, date date not null, time text not null, position text);

do $$ declare t text; begin
 foreach t in array array['activities','daily','plan','races','settings','results'] loop
  execute format('alter table %I enable row level security',t);
  execute format('create policy own on %I for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())',t);
  execute format('grant select,insert,update,delete on %I to authenticated, service_role',t);
 end loop;
end $$;

-- Chaves do Garmin: cada utilizador grava a sua, mas ninguém a consegue voltar a ler pela página.
create table garmin_keys(user_id uuid primary key references auth.users on delete cascade,
 api_key text not null, updated_at timestamptz not null default now(), last_sync timestamptz, last_error text);
alter table garmin_keys enable row level security;
revoke all on garmin_keys from anon, authenticated;
grant select, update on garmin_keys to service_role;

create function set_garmin_key(k text) returns void language plpgsql security definer set search_path = public as $$
begin
 if auth.uid() is null then raise exception 'sem sessão'; end if;
 if coalesce(trim(k),'') = '' then delete from garmin_keys where user_id = auth.uid(); return; end if;
 insert into garmin_keys(user_id, api_key) values (auth.uid(), trim(k))
 on conflict (user_id) do update set api_key = excluded.api_key, updated_at = now(), last_sync = null, last_error = null;
end $$;

create function garmin_status() returns table(saved_at timestamptz, last_sync timestamptz, last_error text)
language sql security definer set search_path = public stable as $$
 select updated_at, last_sync, last_error from garmin_keys where user_id = auth.uid() $$;

revoke execute on function set_garmin_key(text), garmin_status() from public, anon;
grant execute on function set_garmin_key(text), garmin_status() to authenticated;
