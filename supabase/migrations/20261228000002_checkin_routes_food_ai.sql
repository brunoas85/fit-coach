-- Fit Coach — actividad del día, recorridos GPS y límite del análisis de fotos
-- Se puede ejecutar más de una vez.

-- ---------------------------------------------------------------------------
-- daily_checkins: qué actividad eligió el usuario cada día
-- ---------------------------------------------------------------------------

create table if not exists public.daily_checkins (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  checkin_date date not null,
  activity text not null
    check (activity in ('ciclismo', 'crossfit', 'gym', 'natacion', 'running', 'trekking')),
  created_at timestamptz not null default now(),
  primary key (user_id, checkin_date)
);

alter table public.daily_checkins enable row level security;

drop policy if exists "daily_checkins_own" on public.daily_checkins;
create policy "daily_checkins_own"
  on public.daily_checkins for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update, delete on public.daily_checkins to authenticated;

-- ---------------------------------------------------------------------------
-- routes: recorridos grabados con GPS. points = [[latitud, longitud, ms], ...]
-- ---------------------------------------------------------------------------

create table if not exists public.routes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  activity text not null
    check (activity in ('ciclismo', 'crossfit', 'gym', 'natacion', 'running', 'trekking')),
  started_at timestamptz not null,
  ended_at timestamptz not null,
  distance_m integer not null check (distance_m >= 0),
  points jsonb not null check (jsonb_typeof(points) = 'array'),
  created_at timestamptz not null default now(),
  constraint routes_ended_after_started check (ended_at >= started_at)
);

create index if not exists idx_routes_user_started
  on public.routes (user_id, started_at desc);

alter table public.routes enable row level security;

drop policy if exists "routes_own" on public.routes;
create policy "routes_own"
  on public.routes for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update, delete on public.routes to authenticated;

-- ---------------------------------------------------------------------------
-- food_analysis_usage: cada análisis de foto se paga, así que hay un tope
-- diario por usuario. Sin políticas: solo se toca desde la función de abajo.
-- ---------------------------------------------------------------------------

create table if not exists public.food_analysis_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  usage_date date not null,
  used integer not null default 0,
  primary key (user_id, usage_date)
);

alter table public.food_analysis_usage enable row level security;

-- Suma un análisis al usuario actual. Devuelve false si ya llegó al tope.
create or replace function public.consume_food_analysis()
returns boolean
language plpgsql
security definer set search_path = ''
as $$
declare
  daily_limit constant integer := 20;
  current_used integer;
begin
  if auth.uid() is null then
    return false;
  end if;

  insert into public.food_analysis_usage as usage (user_id, usage_date, used)
  values (auth.uid(), current_date, 1)
  on conflict (user_id, usage_date)
    do update set used = usage.used + 1 where usage.used < daily_limit
  returning used into current_used;

  return current_used is not null;
end;
$$;

revoke execute on function public.consume_food_analysis() from public, anon;
grant execute on function public.consume_food_analysis() to authenticated;
