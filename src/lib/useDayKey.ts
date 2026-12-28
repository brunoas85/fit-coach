import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/** Fecha local como `AAAA-MM-DD`. */
export function toDayKey(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Día actual; se actualiza solo si la app queda abierta después de medianoche. */
export function useDayKey(): string {
  const [dayKey, setDayKey] = useState(() => toDayKey(new Date()));

  useEffect(() => {
    const update = () => setDayKey(toDayKey(new Date()));
    const interval = setInterval(update, 30_000);
    const subscription = AppState.addEventListener('change', update);
    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, []);

  return dayKey;
}
