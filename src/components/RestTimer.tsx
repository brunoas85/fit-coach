import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useState } from 'react';
import { Pressable, Text, Vibration, View } from 'react-native';

const REST_TIMER_KEEP_AWAKE_TAG = 'rest-timer';

type RestTimerProps = {
  /** Duración del descanso en segundos (rango típico hipertrofia: 90-180s). */
  durationSeconds: number;
  /**
   * Cambiar este valor (ej. incrementarlo) dispara/reinicia el descanso.
   * Mientras sea 0 el timer se muestra en estado "inactivo".
   */
  triggerKey: number;
  onComplete?: () => void;
};

function formatTime(totalSeconds: number) {
  const safeSeconds = Math.max(0, totalSeconds);
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Cronómetro de descanso. Se activa automáticamente cuando `triggerKey`
 * cambia (ej. al completar una serie) y cuenta regresivo desde
 * `durationSeconds`. Al llegar a 0 cambia de color/mensaje, vibra y libera el
 * keep-awake. Pensado para reusarse en cualquier pantalla de entrenamiento.
 */
export default function RestTimer({ durationSeconds, triggerKey, onComplete }: RestTimerProps) {
  const hasStarted = triggerKey > 0;

  const [remaining, setRemaining] = useState(durationSeconds);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);

  // Se dispara (o reinicia) el descanso cada vez que cambia el triggerKey.
  useEffect(() => {
    if (!hasStarted) return;
    setRemaining(durationSeconds);
    setRunning(true);
    setFinished(false);
    // Solo debe reiniciar cuando cambia el trigger, no cuando cambia la duración a mitad de cuenta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerKey]);

  // Cuenta regresiva de a un segundo mientras esté corriendo.
  useEffect(() => {
    if (!running) return;

    if (remaining <= 0) {
      setRunning(false);
      setFinished(true);
      Vibration.vibrate([0, 300, 150, 300]);
      onComplete?.();
      return;
    }

    const id = setTimeout(() => setRemaining((prev) => prev - 1), 1000);
    return () => clearTimeout(id);
  }, [running, remaining, onComplete]);

  // useKeepAwake() se activa/desactiva solo al montar/desmontar el componente
  // que lo invoca, no en base a una condición; por eso usamos la API
  // imperativa para mantener la pantalla activa únicamente mientras el
  // descanso está corriendo.
  useEffect(() => {
    if (!running) return;

    activateKeepAwakeAsync(REST_TIMER_KEEP_AWAKE_TAG);
    return () => {
      deactivateKeepAwake(REST_TIMER_KEEP_AWAKE_TAG);
    };
  }, [running]);

  const progress = hasStarted && durationSeconds > 0 ? remaining / durationSeconds : 1;

  const addSeconds = (delta: number) => {
    setRemaining((prev) => Math.max(0, prev + delta));
  };

  const skip = () => {
    setRemaining(0);
  };

  return (
    <View className="rounded-2xl border border-border bg-surface p-5">
      <View className="mb-3 flex-row items-center justify-between">
        <Text className="text-xs font-bold uppercase tracking-widest text-text-secondary">
          Descanso
        </Text>
        {hasStarted && (
          <Text
            className={`text-xs font-bold uppercase tracking-widest ${
              finished ? 'text-secondary' : 'text-primary'
            }`}
          >
            {finished ? 'Terminado' : 'En curso'}
          </Text>
        )}
      </View>

      {!hasStarted ? (
        <Text className="text-sm text-text-secondary">
          Se inicia automáticamente al completar una serie.
        </Text>
      ) : (
        <>
          <Text
            className={`mb-3 text-center text-6xl font-black ${
              finished ? 'text-secondary' : 'text-text-primary'
            }`}
          >
            {formatTime(remaining)}
          </Text>

          <View className="mb-4 h-2 overflow-hidden rounded-full bg-surface-alt">
            <View
              className={`h-2 rounded-full ${finished ? 'bg-secondary' : 'bg-primary'}`}
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </View>

          {finished ? (
            <Text className="text-center text-sm font-bold text-secondary">
              ¡Descanso terminado! Arrancá tu próxima serie.
            </Text>
          ) : (
            <View className="flex-row justify-center gap-3">
              <Pressable
                onPress={() => addSeconds(15)}
                className="rounded-xl bg-surface-alt px-4 py-2 active:opacity-70"
              >
                <Text className="text-sm font-semibold text-text-primary">+15s</Text>
              </Pressable>
              <Pressable onPress={skip} className="rounded-xl bg-surface-alt px-4 py-2 active:opacity-70">
                <Text className="text-sm font-semibold text-text-primary">Saltar</Text>
              </Pressable>
            </View>
          )}
        </>
      )}
    </View>
  );
}
