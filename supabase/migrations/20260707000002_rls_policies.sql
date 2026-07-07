-- Fit Coach — Row Level Security
--
-- Regla general:
--   * Tablas con datos personales (profiles, workout_sessions, sets):
--     el usuario solo puede ver/editar sus propias filas.
--   * Tablas de catálogo/referencia (muscle_groups, exercises,
--     exercise_muscles, exercise_equivalents, goal_profiles):
--     lectura pública para cualquier usuario autenticado; la escritura
--     queda reservada al rol de servicio (backoffice/admin), no a la app.

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "profiles_delete_own"
  on public.profiles for delete
  to authenticated
  using (auth.uid() = id);

-- ---------------------------------------------------------------------------
-- workout_sessions
-- ---------------------------------------------------------------------------

alter table public.workout_sessions enable row level security;

create policy "workout_sessions_select_own"
  on public.workout_sessions for select
  to authenticated
  using (auth.uid() = user_id);

create policy "workout_sessions_insert_own"
  on public.workout_sessions for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "workout_sessions_update_own"
  on public.workout_sessions for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "workout_sessions_delete_own"
  on public.workout_sessions for delete
  to authenticated
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- sets
-- ---------------------------------------------------------------------------

alter table public.sets enable row level security;

create policy "sets_select_own"
  on public.sets for select
  to authenticated
  using (auth.uid() = user_id);

create policy "sets_insert_own"
  on public.sets for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "sets_update_own"
  on public.sets for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "sets_delete_own"
  on public.sets for delete
  to authenticated
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Catálogo / datos de referencia: lectura pública para usuarios autenticados
-- ---------------------------------------------------------------------------

alter table public.goal_profiles enable row level security;

create policy "goal_profiles_select_all"
  on public.goal_profiles for select
  to authenticated
  using (true);

alter table public.muscle_groups enable row level security;

create policy "muscle_groups_select_all"
  on public.muscle_groups for select
  to authenticated
  using (true);

alter table public.exercises enable row level security;

create policy "exercises_select_all"
  on public.exercises for select
  to authenticated
  using (true);

alter table public.exercise_muscles enable row level security;

create policy "exercise_muscles_select_all"
  on public.exercise_muscles for select
  to authenticated
  using (true);

alter table public.exercise_equivalents enable row level security;

create policy "exercise_equivalents_select_all"
  on public.exercise_equivalents for select
  to authenticated
  using (true);
