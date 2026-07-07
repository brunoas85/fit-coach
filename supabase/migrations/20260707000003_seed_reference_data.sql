-- Fit Coach — datos de referencia iniciales
-- Reglas por perfil de objetivo (según tabla del spec en CLAUDE.md) y
-- grupos musculares base para arrancar la enciclopedia anatómica.

insert into public.goal_profiles (goal, display_name, focus, rest_seconds_min, rest_seconds_max, notes)
values
  ('runner', 'Runner', 'Resistencia aeróbica, fuerza en el core y tren inferior.', 45, 90,
   'Prevención de lesiones de impacto.'),
  ('hipertrofia', 'Hipertrofia', 'Volumen de trabajo, tensión mecánica, fallos controlados.', 90, 180,
   'Tiempos de descanso óptimos (1.5 a 3 min).'),
  ('ciclista', 'Ciclista', 'Potencia en cuádriceps/glúteos, resistencia muscular.', 60, 120,
   'Trabajo de cadera y lumbares.'),
  ('futbolista', 'Futbolista', 'Potencia, velocidad, agilidad y cambios de ritmo.', 60, 150,
   'Trabajo pliométrico y fuerza unilateral.'),
  ('pruebas_combinadas', 'Pruebas Combinadas', 'Periodización compleja (fuerza + fondo).', 60, 180,
   'Gestión estricta de la fatiga.');

insert into public.muscle_groups (slug, name, region)
values
  ('pectoral', 'Pectoral', 'tren_superior'),
  ('dorsal', 'Dorsal', 'tren_superior'),
  ('hombro', 'Hombro', 'tren_superior'),
  ('biceps', 'Bíceps', 'tren_superior'),
  ('triceps', 'Tríceps', 'tren_superior'),
  ('core', 'Core / Abdomen', 'core'),
  ('lumbares', 'Lumbares', 'core'),
  ('cuadriceps', 'Cuádriceps', 'tren_inferior'),
  ('isquiotibiales', 'Isquiotibiales', 'tren_inferior'),
  ('gluteos', 'Glúteos', 'tren_inferior'),
  ('gemelos', 'Gemelos', 'tren_inferior');
