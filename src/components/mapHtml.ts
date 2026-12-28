import { thinPoints, type RoutePoint } from '../lib/routes/geo';

/** Suficiente para que la línea se vea continua sin trabar el mapa. */
const MAX_DRAWN_POINTS = 1500;

export type MapaRecorridoProps = {
  points: RoutePoint[];
  /** Grabando: el mapa sigue a la persona en lugar de mostrar todo el recorrido. */
  follow: boolean;
};

/** Datos que recibe `dibujar` dentro del mapa. Solo contiene números. */
export function mapPayload({ points, follow }: MapaRecorridoProps): string {
  return JSON.stringify({
    points: thinPoints(points, MAX_DRAWN_POINTS).map(([lat, lng]) => [lat, lng]),
    follow,
  });
}

/** Página del mapa: Leaflet con OpenStreetMap, que no requieren clave de API. */
export function buildMapHtml(color: string): string {
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="">
<style>html,body,#mapa{height:100%;margin:0}#error{font:16px sans-serif;padding:24px;color:#333}</style>
</head>
<body>
<div id="mapa"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>
<script>
if (!window.L) {
  document.body.innerHTML = '<p id="error">No se pudo cargar el mapa. El recorrido se sigue registrando.</p>';
  window.dibujar = function () {};
} else {
  var mapa = L.map('mapa', { attributionControl: false }).setView([-38.4, -63.6], 4);
  L.control.attribution({ prefix: false }).addTo(mapa);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '© colaboradores de OpenStreetMap'
  }).addTo(mapa);
  var linea = L.polyline([], { color: '${color}', weight: 6 }).addTo(mapa);
  var inicio = L.circleMarker([0, 0], { radius: 7, color: '#fff', weight: 2, fillColor: '#176B43', fillOpacity: 1 });
  var actual = L.circleMarker([0, 0], { radius: 9, color: '#fff', weight: 3, fillColor: '${color}', fillOpacity: 1 });
  var primeraVez = true;
  window.dibujar = function (datos) {
    var puntos = datos.points;
    linea.setLatLngs(puntos);
    if (!puntos.length) { inicio.remove(); actual.remove(); return; }
    inicio.setLatLng(puntos[0]).addTo(mapa);
    actual.setLatLng(puntos[puntos.length - 1]).addTo(mapa);
    if (datos.follow || puntos.length === 1) {
      mapa.setView(puntos[puntos.length - 1], primeraVez ? 17 : mapa.getZoom());
    } else {
      mapa.fitBounds(linea.getBounds(), { padding: [30, 30], maxZoom: 18 });
    }
    primeraVez = false;
  };
}
</script>
</body>
</html>`;
}
