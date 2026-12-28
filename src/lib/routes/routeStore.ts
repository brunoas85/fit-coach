import AsyncStorage from '@react-native-async-storage/async-storage';

import type { ActivityType } from '../profile/activities';
import { supabase } from '../supabase';
import type { RoutePoint } from './geo';

export type RouteSummary = {
  id: string;
  activity: ActivityType;
  startedAt: string;
  endedAt: string;
  distanceM: number;
};

export type RouteDraft = {
  id: string;
  activity: ActivityType;
  startedAt: number;
  points: RoutePoint[];
};

const draftKey = (userId: string) => `fit-coach:route-draft:${userId}`;

/** Copia local del recorrido en curso, por si la app se cierra antes de guardar. */
export async function saveDraft(userId: string, draft: RouteDraft): Promise<void> {
  await AsyncStorage.setItem(draftKey(userId), JSON.stringify(draft));
}

export async function loadDraft(userId: string): Promise<RouteDraft | null> {
  const stored = await AsyncStorage.getItem(draftKey(userId));
  return stored ? (JSON.parse(stored) as RouteDraft) : null;
}

export async function clearDraft(userId: string): Promise<void> {
  await AsyncStorage.removeItem(draftKey(userId));
}

export async function saveRoute(
  userId: string,
  draft: RouteDraft,
  endedAt: number,
  distanceM: number
): Promise<void> {
  // El id se genera en el cliente: reintentar no duplica el recorrido.
  const { error } = await supabase.from('routes').upsert(
    {
      id: draft.id,
      user_id: userId,
      activity: draft.activity,
      started_at: new Date(draft.startedAt).toISOString(),
      ended_at: new Date(Math.max(endedAt, draft.startedAt)).toISOString(),
      distance_m: Math.round(distanceM),
      points: draft.points,
    },
    { onConflict: 'id', ignoreDuplicates: true }
  );
  if (error) throw error;
}

export async function fetchRoutes(userId: string): Promise<RouteSummary[]> {
  const { data, error } = await supabase
    .from('routes')
    .select('id, activity, started_at, ended_at, distance_m')
    .eq('user_id', userId)
    .order('started_at', { ascending: false })
    .limit(30);
  if (error) throw error;
  return data.map((row) => ({
    id: row.id,
    activity: row.activity,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    distanceM: row.distance_m,
  }));
}

export async function fetchRoutePoints(id: string): Promise<RoutePoint[]> {
  const { data, error } = await supabase.from('routes').select('points').eq('id', id).single();
  if (error) throw error;
  return data.points;
}
