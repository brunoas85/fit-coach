import { useFocusEffect } from '@react-navigation/native';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import * as Location from 'expo-location';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Text from '../components/AppText';
import MapaRecorrido from '../components/MapaRecorrido';
import PrimaryButton from '../components/PrimaryButton';
import { useAuth } from '../lib/auth/AuthContext';
import { ACTIVITIES, type ActivityType } from '../lib/profile/activities';
import { useProfile } from '../lib/profile/ProfileContext';
import {
  acceptPoint,
  formatDistance,
  formatDuration,
  formatPace,
  routeDistance,
  type RoutePoint,
} from '../lib/routes/geo';
import {
  clearDraft,
  fetchRoutePoints,
  fetchRoutes,
  loadDraft,
  saveDraft,
  saveRoute,
  type RouteDraft,
  type RouteSummary,
} from '../lib/routes/routeStore';
import { createId } from '../lib/training/workoutStore';
import { useThemeColors } from '../theme/ThemeContext';

const KEEP_AWAKE_TAG = 'recorrido';
/** Cada cuántos puntos se guarda la copia local. */
const DRAFT_EVERY = 10;

/** finished: terminado y todavía sin guardar en la cuenta. */
type Status = 'idle' | 'starting' | 'recording' | 'finished' | 'saving';

const lastTime = (draft: RouteDraft) => draft.points[draft.points.length - 1]?.[2] ?? draft.startedAt;

function formatDate(iso: string): string {
  const date = new Date(iso);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1">
      <Text className="text-xs text-text-muted">{label}</Text>
      <Text className="text-xl font-bold text-text-primary">{value}</Text>
    </View>
  );
}

export default function RecorridoScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const { user } = useAuth();
  const userId = user?.id;
  const { activity: todayActivity } = useProfile();
  // Gym y CrossFit no tienen recorrido: si igual se graba uno, va como running.
  const nextActivity: ActivityType =
    todayActivity && ACTIVITIES[todayActivity].destination === 'Recorrido' ? todayActivity : 'running';

  const [status, setStatus] = useState<Status>('idle');
  const [draft, setDraft] = useState<RouteDraft | null>(null);
  const [distance, setDistance] = useState(0);
  const [endedAt, setEndedAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [position, setPosition] = useState<RoutePoint | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [routes, setRoutes] = useState<RouteSummary[] | null>(null);
  const [routesFailed, setRoutesFailed] = useState(false);
  const [openRoute, setOpenRoute] = useState<{ id: string; points: RoutePoint[] | null } | null>(null);

  // El GPS avisa fuera del render: el recorrido real vive en estas referencias.
  const draftRef = useRef<RouteDraft | null>(null);
  const distanceRef = useRef(0);
  const subscription = useRef<Location.LocationSubscription | null>(null);
  const isMounted = useRef(true);

  const stopTracking = () => {
    subscription.current?.remove();
    subscription.current = null;
    deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
  };

  const loadRoutes = useCallback(async () => {
    if (!userId) return;
    setRoutesFailed(false);
    try {
      setRoutes(await fetchRoutes(userId));
    } catch (error) {
      console.warn('No se pudieron cargar los recorridos.', error);
      setRoutesFailed(true);
    }
  }, [userId]);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      stopTracking();
    };
  }, []);

  // Si la app se cerró en medio de un recorrido, lo ofrece para guardar.
  useEffect(() => {
    if (!userId) return;
    loadDraft(userId)
      .then((stored) => {
        if (!stored || draftRef.current || !isMounted.current) return;
        if (stored.points.length < 2) return;
        draftRef.current = stored;
        distanceRef.current = routeDistance(stored.points);
        setDraft(stored);
        setDistance(distanceRef.current);
        setEndedAt(lastTime(stored));
        setStatus('finished');
        setMessage('Recuperamos un recorrido que no se había guardado.');
      })
      .catch((error) => console.warn('No se pudo leer el recorrido pendiente.', error));
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      loadRoutes();
      // Muestra dónde está la persona, sin pedir el permiso antes de tiempo.
      Location.getForegroundPermissionsAsync()
        .then((permission) => (permission.granted ? Location.getCurrentPositionAsync() : null))
        .then((location) => {
          if (location && isMounted.current) {
            setPosition([location.coords.latitude, location.coords.longitude, location.timestamp]);
          }
        })
        .catch(() => {});
    }, [loadRoutes])
  );

  useEffect(() => {
    if (status !== 'recording') return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [status]);

  const handleLocation = (location: Location.LocationObject) => {
    const current = draftRef.current;
    if (!current || !userId) return;
    const { latitude, longitude, accuracy } = location.coords;
    const point: RoutePoint = [
      Number(latitude.toFixed(6)),
      Number(longitude.toFixed(6)),
      Math.round(location.timestamp),
    ];
    const step = acceptPoint(current.points[current.points.length - 1], point, accuracy);
    if (step === null) return;

    const next = { ...current, points: [...current.points, point] };
    draftRef.current = next;
    distanceRef.current += step;
    setDraft(next);
    setDistance(distanceRef.current);
    if (next.points.length % DRAFT_EVERY === 0) {
      saveDraft(userId, next).catch((error) => console.warn('No se pudo guardar la copia local.', error));
    }
  };

  const handleStart = async () => {
    setMessage(null);
    setOpenRoute(null);
    setStatus('starting');
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        setMessage('Necesitamos el permiso de ubicación para registrar el recorrido. Activalo en los ajustes.');
        setStatus('idle');
        return;
      }
      const startedAt = Date.now();
      draftRef.current = { id: createId(), activity: nextActivity, startedAt, points: [] };
      distanceRef.current = 0;
      setDraft(draftRef.current);
      setDistance(0);
      setNow(startedAt);

      const nextSubscription = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.BestForNavigation, timeInterval: 1000, distanceInterval: 3 },
        handleLocation,
        (reason) => {
          console.warn('Error del GPS.', reason);
          setMessage('Se perdió la señal de GPS. Seguimos intentando.');
        }
      );
      if (!isMounted.current) {
        nextSubscription.remove();
        return;
      }
      subscription.current = nextSubscription;
      // Con la pantalla apagada el teléfono deja de avisar la ubicación.
      activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
      setStatus('recording');
    } catch (error) {
      console.warn('No se pudo iniciar el GPS.', error);
      draftRef.current = null;
      setDraft(null);
      setMessage('No se pudo iniciar el GPS. Revisá que la ubicación esté activada.');
      setStatus('idle');
    }
  };

  const discard = () => {
    draftRef.current = null;
    setDraft(null);
    setDistance(0);
    setStatus('idle');
    if (userId) clearDraft(userId).catch(() => {});
  };

  const save = async (finishedAt: number) => {
    const current = draftRef.current;
    if (!current || !userId) return;
    setStatus('saving');
    try {
      await saveRoute(userId, current, finishedAt, distanceRef.current);
      discard();
      setMessage(`¡Muy bien! Guardaste ${formatDistance(distanceRef.current)}.`);
      loadRoutes();
    } catch (error) {
      console.warn('No se pudo guardar el recorrido.', error);
      setMessage('No se pudo guardar el recorrido. Quedó en el teléfono: reintentá cuando tengas conexión.');
      setStatus('finished');
    }
  };

  const handleFinish = async () => {
    stopTracking();
    const current = draftRef.current;
    if (!current || !userId) return;
    if (current.points.length < 2) {
      discard();
      setMessage('No se registró movimiento con buena señal de GPS, así que no se guardó nada.');
      return;
    }
    const finishedAt = Date.now();
    setEndedAt(finishedAt);
    setMessage(null);
    await saveDraft(userId, current).catch(() => {});
    await save(finishedAt);
  };

  const handleOpenRoute = async (id: string) => {
    if (openRoute?.id === id) {
      setOpenRoute(null);
      return;
    }
    setOpenRoute({ id, points: null });
    try {
      const points = await fetchRoutePoints(id);
      setOpenRoute((prev) => (prev?.id === id ? { id, points } : prev));
    } catch (error) {
      console.warn('No se pudo cargar el recorrido.', error);
      setOpenRoute((prev) => (prev?.id === id ? null : prev));
      setMessage('No se pudo abrir el recorrido. Revisá tu conexión.');
    }
  };

  const elapsed = draft ? (status === 'recording' ? now : endedAt) - draft.startedAt : 0;
  const isWaitingGps = status === 'recording' && draft?.points.length === 0;
  const isBusy = status === 'recording' || status === 'finished' || status === 'saving';

  return (
    <ScrollView
      className="flex-1 bg-background px-5"
      contentContainerStyle={{ paddingTop: 20, paddingBottom: insets.bottom + 32 }}
      showsVerticalScrollIndicator={false}
    >
      {message && <Text className="mb-4 text-sm text-text-primary">{message}</Text>}

      {draft && isBusy ? (
        <>
          <Text className="mb-3 text-2xl font-bold text-text-primary">{ACTIVITIES[draft.activity].label}</Text>
          <MapaRecorrido points={draft.points} follow={status === 'recording'} />
          <View className="my-4 flex-row rounded-2xl border border-border bg-surface px-4 py-3">
            <Stat label="Distancia" value={formatDistance(distance)} />
            <Stat label="Tiempo" value={formatDuration(elapsed)} />
            <Stat
              label={draft.activity === 'ciclismo' ? 'Velocidad' : 'Ritmo'}
              value={formatPace(draft.activity, distance, elapsed)}
            />
          </View>

          {status === 'recording' ? (
            <>
              <Text className="mb-4 text-sm text-text-secondary">
                {isWaitingGps
                  ? 'Buscando una señal de GPS precisa. Funciona mejor al aire libre.'
                  : 'Dejá la app abierta y la pantalla encendida: si no, se pierde parte del recorrido.'}
              </Text>
              <PrimaryButton label="Terminar" onPress={handleFinish} />
            </>
          ) : (
            <>
              <PrimaryButton
                label={status === 'saving' ? 'Guardando...' : 'Guardar recorrido'}
                onPress={() => save(endedAt)}
                disabled={status === 'saving'}
              />
              {status === 'finished' && (
                <View className="mt-2">
                  <PrimaryButton
                    label="Descartar"
                    onPress={() => {
                      discard();
                      setMessage(null);
                    }}
                    variant="outline"
                  />
                </View>
              )}
            </>
          )}
        </>
      ) : (
        <>
          <Text className="mb-1 text-2xl font-bold text-text-primary">Registrar recorrido</Text>
          <Text className="mb-4 text-sm text-text-secondary">
            Se va a guardar como {ACTIVITIES[nextActivity].label}. Podés cambiar la actividad en Hoy.
          </Text>
          {position && (
            <View className="mb-4">
              <MapaRecorrido points={[position]} follow />
            </View>
          )}
          <PrimaryButton
            label={status === 'starting' ? 'Iniciando GPS...' : 'Empezar'}
            onPress={handleStart}
            disabled={status === 'starting'}
          />
        </>
      )}

      <Text className="mb-3 mt-8 text-xl font-bold text-text-primary">Mis recorridos</Text>
      {routesFailed && (
        <View className="mb-4 rounded-2xl border border-border bg-surface p-4">
          <Text className="mb-3 text-sm text-text-primary">
            No se pudieron cargar tus recorridos. Revisá tu conexión.
          </Text>
          <PrimaryButton label="Reintentar" onPress={loadRoutes} variant="outline" />
        </View>
      )}
      {routes === null && !routesFailed && <ActivityIndicator color={colors.primary} />}
      {routes?.length === 0 && (
        <Text className="text-sm text-text-secondary">Cuando termines un recorrido, va a aparecer acá.</Text>
      )}
      {routes?.map((route) => {
        const duration = Date.parse(route.endedAt) - Date.parse(route.startedAt);
        const isOpen = openRoute?.id === route.id;
        return (
          <View key={route.id} className="mb-3 rounded-2xl border border-border bg-surface p-4">
            <Pressable
              onPress={() => handleOpenRoute(route.id)}
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              className="active:opacity-70"
            >
              <Text className="text-lg font-bold text-text-primary">
                {ACTIVITIES[route.activity].label} · {formatDistance(route.distanceM)}
              </Text>
              <Text className="mt-0.5 text-sm text-text-secondary">
                {formatDate(route.startedAt)} · {formatDuration(duration)} ·{' '}
                {formatPace(route.activity, route.distanceM, duration)}
              </Text>
              <Text className="mt-1 text-sm font-semibold text-primary">
                {isOpen ? 'Ocultar mapa' : 'Ver mapa'}
              </Text>
            </Pressable>
            {isOpen && (
              <View className="mt-3">
                {openRoute.points ? (
                  <MapaRecorrido points={openRoute.points} follow={false} />
                ) : (
                  <ActivityIndicator color={colors.primary} />
                )}
              </View>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}
