create table activities(user_id uuid not null default auth.uid() references auth.users on delete cascade,
 id text not null, date date not null, sport text not null, name text,
 minutes numeric not null, moving numeric, km numeric, hr int, indoor boolean not null default false,
 primary key(user_id,id));
create table daily(user_id uuid not null default auth.uid() references auth.users on delete cascade,
 date date not null, hrv numeric, hrv_week numeric, hrv_status text, vo2 numeric, rhr int, sleep_h numeric, sleep_score int,
 primary key(user_id,date));
create table plan(user_id uuid not null default auth.uid() references auth.users on delete cascade,
 id uuid not null default gen_random_uuid(), date date not null, sport text not null, minutes numeric not null, title text,
 skip boolean not null default false, km numeric, steps jsonb, primary key(user_id,id));
create table races(user_id uuid not null default auth.uid() references auth.users on delete cascade,
 id text not null, date date not null, name text not null, info text, choice text, primary key(user_id,id));
create table settings(user_id uuid primary key default auth.uid() references auth.users on delete cascade,
 age int not null default 40, hrmax int, lthr int default 165, tpace int default 300);

do $$ declare t text; begin
 foreach t in array array['activities','daily','plan','races','settings'] loop
  execute format('alter table %I enable row level security',t);
  execute format('create policy own on %I for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())',t);
  execute format('grant select,insert,update,delete on %I to authenticated, service_role',t);
 end loop;
end $$;
