import { useEffect, useMemo, useRef } from 'react';
import { View } from 'react-native';

import { PALETTES } from '../theme/palettes';
import { buildMapHtml, mapPayload, type MapaRecorridoProps } from './mapHtml';

type MapWindow = Window & { dibujar?: (data: unknown) => void };

/** Mapa del recorrido en la web. La versión para teléfonos está en MapaRecorrido.tsx. */
export default function MapaRecorrido(props: MapaRecorridoProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const html = useMemo(() => buildMapHtml(PALETTES.light.primary), []);
  const payload = mapPayload(props);

  const draw = () => (frame.current?.contentWindow as MapWindow | null)?.dibujar?.(JSON.parse(payload));

  useEffect(() => {
    draw();
  }, [payload]);

  return (
    <View className="h-80 overflow-hidden rounded-2xl border border-border">
      <iframe
        ref={frame}
        title="Mapa del recorrido"
        srcDoc={html}
        onLoad={draw}
        style={{ border: 0, width: '100%', height: '100%' }}
      />
    </View>
  );
}
