import { View } from 'react-native';

import type { Verdict } from '../lib/nutrition/calories';
import Text from './AppText';

const TONE_STYLES: Record<Verdict['tone'], { container: string; text: string }> = {
  ok: { container: 'border-success', text: 'text-success' },
  over: { container: 'border-primary', text: 'text-primary' },
  under: { container: 'border-secondary', text: 'text-secondary' },
};

/** Resultado de comparar las calorías con la meta: de más, de menos o justo. */
export default function VerdictCard({ verdict }: { verdict: Verdict }) {
  const styles = TONE_STYLES[verdict.tone];
  return (
    <View className={`mb-3 rounded-2xl border bg-surface-alt px-4 py-3 ${styles.container}`}>
      <Text className={`text-base font-bold ${styles.text}`}>
        {verdict.tone === 'ok' ? '🎉 ' : ''}
        {verdict.message}
      </Text>
    </View>
  );
}
