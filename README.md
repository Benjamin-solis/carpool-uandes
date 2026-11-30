# Carpool UAndes 🚗

Prototipo funcional de **carpooling para alumnos de la Universidad de los Andes**: un alumno publica su viaje en auto, los demás ven los asientos disponibles, reservan y siguen el trayecto por calles reales hasta el campus.

**Demo en vivo → https://carpool-uandes-au6v1i.freebuff.site**

> Los datos son ficticios y la verificación de identidad es simulada. Es un prototipo de producto y de interfaz, no un servicio en producción.

---

## Capturas

<table>
  <tr>
    <td><img src="docs/buscar-direccion.png" width="220" alt="Buscar destino con predicciones de direcciones" /><br /><sub>Búsqueda de destino con predicciones</sub></td>
    <td><img src="docs/selector-auto.png" width="220" alt="Selector de auto con 4 opciones" /><br /><sub>Selector de auto al publicar</sub></td>
    <td><img src="docs/conductor-mapa.png" width="220" alt="Mapa del conductor con su auto" /><br /><sub>Conductor en ruta, con su auto</sub></td>
  </tr>
  <tr>
    <td><img src="docs/pasajero-recogida.png" width="220" alt="Pasajero con recogida en 2 minutos" /><br /><sub>Recogida con cuenta atrás real</sub></td>
    <td><img src="docs/pasajero-a-bordo.png" width="220" alt="Pasajero a bordo camino al campus" /><br /><sub>A bordo, camino a la UAndes</sub></td>
    <td></td>
  </tr>
</table>

## Qué hace

**Acceso**
- Ingreso con correo institucional `@uandes.cl` (validado contra un directorio ficticio, sin contraseña).
- Para publicar un viaje se pide licencia **clase B** vigente; el pasajero solo necesita ser alumno regular.

**Conductor**
- Publica un viaje: punto de encuentro, hora de salida, asientos ofrecidos y **su auto** (sedán, SUV, camioneta o hatchback, cada uno con su tope de asientos).
- Ve las solicitudes que llegan, con el punto donde debe recoger a cada pasajero, y las acepta o rechaza.
- Cierra con la comisión del servicio por asiento aceptado.
- Sigue su viaje en el mapa: el auto avanza por la ruta y cada pasajero muestra "Recoges en X min" o "Ya subió".
- Estados del viaje: `publicado → en curso → terminado`.

**Pasajero**
- Busca destino escribiendo: sugerencias de direcciones reales mientras escribe y ruta estimada por calles.
- Ve los viajes disponibles con hora, auto, asientos libres, aporte y conductor.
- Reserva asiento y sigue el viaje: el tiempo de recogida **baja en vivo** según la distancia restante del conductor, y después del punto de encuentro la tarjeta pasa a "Llegas a la UAndes" con barra de avance y llegada estimada.

## Cómo está hecho

| Pieza | Implementación |
| --- | --- |
| Frontend | Next.js 15 (App Router, `output: "export"`) · React 19 · TypeScript · Tailwind CSS 4 |
| Mapas | Leaflet 1.9 + tiles de OpenStreetMap |
| Direcciones | [Photon](https://photon.komoot.io/) (geocodificación y autocompletado, sin API key) |
| Rutas por calles | [OSRM](https://project-osrm.org/) público (distancia y geometría del recorrido) |
| Autos | SVGs propios con volumen y sombreado, generados en `components/Vehicles.tsx` |
| Estado | React Context + `localStorage` (sin backend) |
| Hosting | Cloudflare Workers con assets estáticos vía Freebuff Sites (`sites/deploy.json`) |

El ETA de recogida se calcula con la distancia que le queda al conductor por la ruta y una velocidad urbana estimada (~21 km/h), de modo que el número baja a medida que el auto avanza.

## Correrlo localmente

```bash
npm install
npm run dev
```

Abre <http://localhost:3000>. Para entrar sin configurar nada, usa un correo del directorio ficticio, por ejemplo `benjamin.solis` (el campo acepta solo la parte antes de la `@`). El directorio está en `components/Session.tsx`.

Otros comandos:

```bash
npx tsc --noEmit   # chequeo de tipos
npm run build      # build estático en out/
```

## Estructura

```
app/                 Páginas (App Router): buscar, publicar, viaje, solicitudes, ingreso
  page.tsx           Lista de viajes disponibles + hoja de detalle con mapa
  publicar/          Formulario del conductor: ruta, hora, asientos y auto
  viaje/             Seguimiento del viaje (conductor y pasajero)
  solicitudes/       Solicitudes recibidas y comisión
  ingreso/           Verificación de correo UAndes y de licencia
components/
  RealMap.tsx        Mapa Leaflet, iconos y ajuste de encuadre
  Route.ts           Ruteo por calles y estimación de minutos
  Vehicles.tsx       Arte SVG de los 4 autos
  Ride.tsx           Estado del viaje y de la reserva (localStorage)
  Session.tsx        Sesión y directorio de alumnos
  Geocode.ts         Autocompletado de direcciones (Photon)
sites/               Manifiesto y Worker para el deploy
docs/                Capturas usadas en este README
```

## Alcance del prototipo

Lo que está simulado a propósito:

- La verificación de correo y de licencia: no se envían correos ni se leen documentos.
- No hay backend ni base de datos: el viaje y la reserva se guardan en el navegador, así que dos dispositivos no comparten el mismo viaje.
- El avance del auto es simulado con un temporizador; no hay seguimiento GPS continuo.
- El aporte es fijo ($1.900 por asiento) y no proporcional a la distancia; la comisión es de $300 por asiento aceptado.
- Depende de servicios públicos gratuitos (Photon y OSRM demo), sujetos a límites de uso.

## Autor

Benjamín Solís · [github.com/Benjamin-solis](https://github.com/Benjamin-solis)

Mapas y datos de geocodificación © colaboradores de OpenStreetMap.
