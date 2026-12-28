import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { useAuth } from '../auth/AuthContext';
import type { BodyData } from '../nutrition/calories';
import { supabase } from '../supabase';
import { useDayKey } from '../useDayKey';
import type { ActivityType } from './activities';

export type Profile = {
  name: string | null;
  /** null mientras falte alguno de los datos. */
  body: BodyData | null;
};

export type ProfileContextValue = {
  /** null hasta que carga. */
  profile: Profile | null;
  /** Actividad elegida para hoy. */
  activity: ActivityType | null;
  hasError: boolean;
  reload: () => void;
  /** Estas dos lanzan un error si no se pudo guardar. */
  saveProfile: (name: string, body: BodyData | null) => Promise<void>;
  saveActivity: (activity: ActivityType) => Promise<void>;
};

const ProfileContext = createContext<ProfileContextValue | undefined>(undefined);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id;
  const dayKey = useDayKey();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [checkin, setCheckin] = useState<{ dayKey: string; activity: ActivityType } | null>(null);
  const [hasError, setHasError] = useState(false);
  const requestId = useRef(0);

  const reload = useCallback(async () => {
    if (!userId) return;
    const currentRequest = ++requestId.current;
    setHasError(false);
    const [profileResult, checkinResult] = await Promise.all([
      supabase
        .from('profiles')
        .select('full_name, sex, birth_date, height_cm, weight_kg')
        .eq('id', userId)
        .single(),
      supabase
        .from('daily_checkins')
        .select('activity')
        .eq('user_id', userId)
        .eq('checkin_date', dayKey)
        .maybeSingle(),
    ]);
    if (currentRequest !== requestId.current) return;

    const error = profileResult.error ?? checkinResult.error;
    if (error) console.warn('No se pudo cargar el perfil o la actividad del día.', error);
    setHasError(error !== null);

    if (profileResult.data) {
      const { full_name, sex, birth_date, height_cm, weight_kg } = profileResult.data;
      setProfile({
        name: full_name,
        body:
          sex && birth_date && height_cm && weight_kg
            ? { sex, birthDate: birth_date, heightCm: height_cm, weightKg: weight_kg }
            : null,
      });
    }
    if (checkinResult.data) setCheckin({ dayKey, activity: checkinResult.data.activity });
  }, [userId, dayKey]);

  useEffect(() => {
    reload();
    return () => {
      requestId.current += 1;
    };
  }, [reload]);

  const activity = checkin?.dayKey === dayKey ? checkin.activity : null;

  const value = useMemo<ProfileContextValue>(
    () => ({
      profile,
      activity,
      hasError,
      reload,
      saveProfile: async (name, body) => {
        if (!userId) return;
        const { error } = await supabase
          .from('profiles')
          .update({
            full_name: name,
            ...(body && {
              sex: body.sex,
              birth_date: body.birthDate,
              height_cm: body.heightCm,
              weight_kg: body.weightKg,
            }),
          })
          .eq('id', userId);
        if (error) throw error;
        setProfile((prev) => ({ name, body: body ?? prev?.body ?? null }));
      },
      saveActivity: async (nextActivity) => {
        if (!userId) return;
        const { error } = await supabase
          .from('daily_checkins')
          .upsert({ user_id: userId, checkin_date: dayKey, activity: nextActivity });
        if (error) throw error;
        setCheckin({ dayKey, activity: nextActivity });
      },
    }),
    [profile, activity, hasError, reload, userId, dayKey]
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileContextValue {
  const context = useContext(ProfileContext);
  if (context === undefined) {
    throw new Error('useProfile debe usarse dentro de un ProfileProvider.');
  }
  return context;
}
