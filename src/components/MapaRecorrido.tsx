import { useEffect, useMemo, useRef } from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';

import { PALETTES } from '../theme/palettes';
import { buildMapHtml, mapPayload, type MapaRecorridoProps } from './mapHtml';

/** Mapa del recorrido en iOS y Android. La versión web está en MapaRecorrido.web.tsx. */
export default function MapaRecorrido(props: MapaRecorridoProps) {
  const webView = useRef<WebView>(null);
  const source = useMemo(
    // OpenStreetMap exige saber de qué página viene el pedido.
    () => ({ html: buildMapHtml(PALETTES.light.primary), baseUrl: 'https://localhost/' }),
    []
  );
  const script = `window.dibujar(${mapPayload(props)}); true;`;

  useEffect(() => {
    webView.current?.injectJavaScript(`window.dibujar && ${script}`);
  }, [script]);

  return (
    <View className="h-80 overflow-hidden rounded-2xl border border-border">
      <WebView
        ref={webView}
        source={source}
        originWhitelist={['*']}
        applicationNameForUserAgent="FitCoach/1.0"
        nestedScrollEnabled
        onLoadEnd={() => webView.current?.injectJavaScript(script)}
      />
    </View>
  );
}
