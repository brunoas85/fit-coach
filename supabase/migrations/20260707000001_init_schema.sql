-- Fit Coach — esquema inicial
-- Motor de Entrenamiento Adaptativo + Módulo de Objetivos Específicos
--
-- Convenciones:
--   * PK uuid generadas con gen_random_uuid() (extensión pgcrypto).
--   * Timestamps de auditoría created_at / updated_at en tablas mutables.
--   * "goal" representa el perfil de objetivo del usuario (runner, hipertrofia,
--     ciclista, futbolista, pruebas_combinadas) definido en CLAUDE.md.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------------

create type public.goal_type as enum (
  'runner',
  'hipertrofia',
  'ciclista',
  'futbolista',
  'pruebas_combinadas'
);

create type public.exercise_muscle_role as enum ('primary', 'secondary');

-- ---------------------------------------------------------------------------
-- Helper: mantener updated_at al día
-- ---------------------------------------------------------------------------

create function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles: datos de usuario + objetivo elegido
-- Se completa 1:1 con auth.users (ver trigger handle_new_user más abajo).
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  goal public.goal_type,
  sex text check (sex in ('male', 'female', 'other')),
  birth_date date,
  height_cm numeric(5, 2) check (height_cm > 0),
  weight_kg numeric(5, 2) check (weight_kg > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'Perfil de usuario y objetivo de entrenamiento seleccionado.';

create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

-- Crea automáticamente una fila en profiles cuando se registra un usuario.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------------------------------------------------------------------------
-- goal_profiles: reglas de referencia por perfil de objetivo
-- (tiempos de descanso, foco de trabajo). Datos estáticos, no por usuario.
-- ---------------------------------------------------------------------------

create table public.goal_profiles (
  goal public.goal_type primary key,
  display_name text not null,
  focus text not null,
  rest_seconds_min integer not null check (rest_seconds_min >= 0),
  rest_seconds_max integer not null check (rest_seconds_max >= rest_seconds_min),
  notes text
);

comment on table public.goal_profiles is 'Reglas de referencia (foco, descansos) por perfil de objetivo.';

-- ---------------------------------------------------------------------------
-- muscle_groups: enciclopedia anatómica
-- ---------------------------------------------------------------------------

create table public.muscle_groups (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  region text,
  created_at timestamptz not null default now()
);

comment on table public.muscle_groups is 'Grupos musculares usados por el mapa anatómico interactivo.';

-- ---------------------------------------------------------------------------
-- exercises: catálogo de ejercicios
-- ---------------------------------------------------------------------------

create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  equipment text,
  primary_muscle_group_id uuid references public.muscle_groups (id),
  video_url text,
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.exercises is 'Catálogo de ejercicios disponibles en la app.';

create index idx_exercises_primary_muscle_group
  on public.exercises (primary_muscle_group_id);

create trigger set_exercises_updated_at
  before update on public.exercises
  for each row execute procedure public.set_updated_at();

-- ---------------------------------------------------------------------------
-- exercise_muscles: relación músculo <-> ejercicio (many-to-many)
-- Permite a la enciclopedia anatómica listar qué ejercicios activan un músculo.
-- ---------------------------------------------------------------------------

create table public.exercise_muscles (
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  muscle_group_id uuid not null references public.muscle_groups (id) on delete cascade,
  role public.exercise_muscle_role not null default 'secondary',
  primary key (exercise_id, muscle_group_id)
);

comment on table public.exercise_muscles is 'Relación muchos-a-muchos entre ejercicios y grupos musculares que activan.';

create index idx_exercise_muscles_muscle_group
  on public.exercise_muscles (muscle_group_id);

-- ---------------------------------------------------------------------------
-- exercise_equivalents: ejercicios equivalentes para rotación/alternancia
-- Relación dirigida; la app debe insertar (y consultar) en ambos sentidos
-- para tratarla como simétrica (A equivalente de B implica B equivalente de A).
-- ---------------------------------------------------------------------------

create table public.exercise_equivalents (
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  equivalent_exercise_id uuid not null references public.exercises (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (exercise_id, equivalent_exercise_id),
  constraint exercise_equivalents_not_self check (exercise_id <> equivalent_exercise_id)
);

comment on table public.exercise_equivalents is 'Pares de ejercicios equivalentes para la rotación automática y evitar el estancamiento.';

-- ---------------------------------------------------------------------------
-- workout_sessions: una sesión/entrenamiento de un usuario
-- ---------------------------------------------------------------------------

create table public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  goal public.goal_type,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint workout_sessions_ended_after_started
    check (ended_at is null or ended_at >= started_at)
);

comment on table public.workout_sessions is 'Sesión de entrenamiento de un usuario. "goal" guarda el objetivo vigente al momento de la sesión.';

create index idx_workout_sessions_user_started
  on public.workout_sessions (user_id, started_at desc);

create trigger set_workout_sessions_updated_at
  before update on public.workout_sessions
  for each row execute procedure public.set_updated_at();

-- ---------------------------------------------------------------------------
-- sets: series registradas dentro de una sesión (núcleo de sobrecarga progresiva)
-- user_id está desnormalizado desde workout_sessions para simplificar las
-- políticas de RLS y las consultas de historial de cargas por ejercicio/usuario.
-- ---------------------------------------------------------------------------

create table public.sets (
  id uuid primary key default gen_random_uuid(),
  workout_session_id uuid not null references public.workout_sessions (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id),
  set_number integer not null check (set_number > 0),
  reps integer not null check (reps >= 0),
  weight_kg numeric(6, 2) check (weight_kg >= 0),
  rpe numeric(3, 1) check (rpe >= 0 and rpe <= 10),
  rest_seconds integer check (rest_seconds >= 0),
  completed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

comment on table public.sets is 'Serie individual (reps, peso, rpe, orden) usada para el historial de cargas y la sobrecarga progresiva.';

-- Historial de cargas por ejercicio y usuario (clave para sobrecarga progresiva).
create index idx_sets_user_exercise_completed
  on public.sets (user_id, exercise_id, completed_at desc);

create index idx_sets_workout_session
  on public.sets (workout_session_id, set_number);
