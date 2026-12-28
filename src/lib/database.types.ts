/**
 * Tipos de la base de datos de Supabase.
 *
 * Mantenidos a mano en sync con supabase/migrations/*.sql. Si en el futuro se
 * levanta un proyecto Supabase real, se pueden regenerar automáticamente con:
 *
 *   npx supabase gen types typescript --project-id <id> > src/lib/database.types.ts
 *
 * (o --local si se corre `supabase start` contra Docker).
 */

import type { ActivityType } from './profile/activities';
import type { RoutePoint } from './routes/geo';

export type GoalType =
  | 'runner'
  | 'hipertrofia'
  | 'ciclista'
  | 'futbolista'
  | 'pruebas_combinadas';

export type ExerciseMuscleRole = 'primary' | 'secondary';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          goal: GoalType | null;
          sex: 'male' | 'female' | 'other' | null;
          birth_date: string | null;
          height_cm: number | null;
          weight_kg: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          goal?: GoalType | null;
          sex?: 'male' | 'female' | 'other' | null;
          birth_date?: string | null;
          height_cm?: number | null;
          weight_kg?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
        Relationships: [];
      };
      goal_profiles: {
        Row: {
          goal: GoalType;
          display_name: string;
          focus: string;
          rest_seconds_min: number;
          rest_seconds_max: number;
          notes: string | null;
        };
        Insert: Database['public']['Tables']['goal_profiles']['Row'];
        Update: Partial<Database['public']['Tables']['goal_profiles']['Row']>;
        Relationships: [];
      };
      muscle_groups: {
        Row: {
          id: string;
          slug: string;
          name: string;
          region: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          region?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['muscle_groups']['Insert']>;
        Relationships: [];
      };
      exercises: {
        Row: {
          id: string;
          slug: string;
          name: string;
          description: string | null;
          equipment: string | null;
          primary_muscle_group_id: string | null;
          video_url: string | null;
          image_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          description?: string | null;
          equipment?: string | null;
          primary_muscle_group_id?: string | null;
          video_url?: string | null;
          image_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['exercises']['Insert']>;
        Relationships: [];
      };
      exercise_muscles: {
        Row: {
          exercise_id: string;
          muscle_group_id: string;
          role: ExerciseMuscleRole;
        };
        Insert: {
          exercise_id: string;
          muscle_group_id: string;
          role?: ExerciseMuscleRole;
        };
        Update: Partial<Database['public']['Tables']['exercise_muscles']['Insert']>;
        Relationships: [];
      };
      exercise_equivalents: {
        Row: {
          exercise_id: string;
          equivalent_exercise_id: string;
          created_at: string;
        };
        Insert: {
          exercise_id: string;
          equivalent_exercise_id: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['exercise_equivalents']['Insert']>;
        Relationships: [];
      };
      workout_sessions: {
        Row: {
          id: string;
          user_id: string;
          goal: GoalType | null;
          started_at: string;
          ended_at: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          goal?: GoalType | null;
          started_at?: string;
          ended_at?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['workout_sessions']['Insert']>;
        Relationships: [];
      };
      sets: {
        Row: {
          id: string;
          workout_session_id: string;
          user_id: string;
          exercise_id: string;
          set_number: number;
          reps: number;
          weight_kg: number | null;
          rpe: number | null;
          rest_seconds: number | null;
          completed_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          workout_session_id: string;
          user_id: string;
          exercise_id: string;
          set_number: number;
          reps: number;
          weight_kg?: number | null;
          rpe?: number | null;
          rest_seconds?: number | null;
          completed_at?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['sets']['Insert']>;
        Relationships: [];
      };
      daily_checkins: {
        Row: {
          user_id: string;
          checkin_date: string;
          activity: ActivityType;
          created_at: string;
        };
        Insert: {
          user_id: string;
          checkin_date: string;
          activity: ActivityType;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['daily_checkins']['Insert']>;
        Relationships: [];
      };
      routes: {
        Row: {
          id: string;
          user_id: string;
          activity: ActivityType;
          started_at: string;
          ended_at: string;
          distance_m: number;
          points: RoutePoint[];
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          activity: ActivityType;
          started_at: string;
          ended_at: string;
          distance_m: number;
          points: RoutePoint[];
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['routes']['Insert']>;
        Relationships: [];
      };
    };
    // Requeridos por el generic `GenericSchema` de @supabase/postgrest-js para
    // que la inferencia de tipos de `.from(...)` funcione (no hay vistas ni
    // funciones RPC en el schema todavía).
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
}
