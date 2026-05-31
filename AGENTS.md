# Karaoke onFire — Contexto del proyecto

## Descripción
App de karaoke para Amazon Fire TV con React Native (react-native-tvos), backend Node.js + Socket.io, y web móvil en React + Vite. Integración con Spotify Connect API y letras sincronizadas via LRCLIB.

## Arquitectura

```
karaoke-app/
├── backend/         → Node.js + Express + Socket.io
├── web-mobile/      → React + Vite
└── tvapp/           → React Native (react-native-tvos)
```

## Estado del proyecto: EN PRODUCCIÓN (todo en línea)
El proyecto ya **no se levanta desde el ordenador**: los tres componentes están desplegados y en funcionamiento.

| Componente | Dónde corre | URL / Acceso |
|------------|-------------|--------------|
| Backend | Render.com (Docker, región Frankfurt, plan Free) | `https://api.karaoke-onfire.danidev.eu` |
| Web móvil | Netlify | `https://karaoke-onfire.danidev.eu` |
| TV App | APK instalada en el Amazon Fire TV | App nativa en el dispositivo |

- **Backend** → URL fija en [tvapp/src/utils/constants.js](tvapp/src/utils/constants.js) (`BACKEND_URL`). Config de infra en [render.yaml](render.yaml). El plan Free de Render **duerme tras 15 min de inactividad** (primera petición tras dormir tarda en responder).
- **Web móvil** → la URL del backend se inyecta vía `VITE_BACKEND_URL` (definida en Netlify). Ver [web-mobile/.env.example](web-mobile/.env.example).
- **TV App** → APK release ya instalada en el Fire TV, con la URL de producción del backend fijada. No requiere Metro ni ADB para uso normal.

## Desarrollo local (opcional, solo si hay que depurar)
Normalmente no es necesario porque todo está desplegado. Si en algún momento hace falta correr en local:

```bash
# Backend
cd backend && npm run dev          # puerto 3001

# Web móvil
cd web-mobile && npm run dev        # puerto 5173

# TV App (Metro + Fire TV vía ADB) — solo para depurar la app nativa
cd tvapp && npx react-native start --port 8082
adb connect <IP_FIRE_TV>:5555
adb -s <IP_FIRE_TV>:5555 reverse tcp:8082 tcp:8082
adb -s <IP_FIRE_TV>:5555 shell am force-stop com.tvapp
adb -s <IP_FIRE_TV>:5555 shell am start -n com.tvapp/.MainActivity -e "RCTDevServerURL" "http://<IP_PC>:8082"
```

Para desarrollo local hay que apuntar las URLs (backend/web) a la IP del PC en lugar de las de producción.

## Notas importantes de desarrollo
- Siempre usar `--legacy-peer-deps` al instalar paquetes en `tvapp/`
- Todas las animaciones en tvapp DEBEN usar `useNativeDriver: true`
- NO mezclar `useNativeDriver: true` y `false` en el mismo componente Animated
- El emulador Android TV usa `10.0.2.2` en lugar de la IP del PC para el backend
- `react-native-tvos` se registra como versión `0.83.0-0` — causa conflictos de peer deps con muchos paquetes

## Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| TV App | React Native (react-native-tvos fork) |
| Navegación TV | @react-navigation/native-stack |
| Web móvil | React + Vite |
| Backend | Node.js + Express |
| Real-time | Socket.io |
| Auth | Spotify OAuth 2.0 |
| Reproducción | Spotify Connect API (Web API) |
| Letras | LRCLIB API |
| QR | react-native-qrcode-svg + react-native-svg |
| Storage | @react-native-async-storage/async-storage@1.23.1 |
| HTTP | axios |

## Spotify
- Client ID en `tvapp/.env` como `SPOTIFY_CLIENT_ID`
- Client Secret en `backend/.env`
- Redirect URI: `mykaraokeapp://callback`
- Requiere Spotify Premium para reproducción
- El Web Playback SDK NO funciona en WebView de Android — se usa Spotify Connect API

## Seguridad — secreto de sesión (issue #21) — ✅ DESPLEGADO Y ACTIVO
El backend es público y antes no autenticaba ninguna superficie. Se introdujo un
`SESSION_SECRET` compartido que autentica la TV y a los invitados.
**Verificado el 2026-05-31 contra producción**: `/spotify/*` sin la cabecera
devuelve `401` y el handshake del socket sin secreto (o con uno falso) es
rechazado con `unauthorized`. Es decir, `SESSION_SECRET` ya está definido en
Render y la validación está ACTIVA (ya no opera en fail-open).
- **Backend**: env var `SESSION_SECRET` (Render). Middleware `requireSessionSecret`
  exige la cabecera `x-session-secret` en `/spotify/*`; `io.use()` exige el secreto
  en `handshake.auth.secret`. `play_with_countdown` valida `socket.id === connectedClients.tv`.
  **Fail-open** solo si la env var NO está definida (mecanismo para despliegue por
  fases; en producción ya está definida, así que no aplica).
- **TV app**: `SESSION_SECRET` en `tvapp/.env` (vía `@env`). Va en el handshake del
  socket, en la cabecera de las llamadas `/spotify/*`, y se inyecta en el QR (`?s=...`).
- **Web móvil**: lee el secreto de `?s=` en la URL del QR, lo persiste en `localStorage`,
  y lo envía en el handshake y en la búsqueda.
- ⚠️ El `SESSION_SECRET` de la TV (`tvapp/.env`) y el de Render **deben coincidir**.
  Cambiarlo obliga a rebuildear el APK de la TV.

## Features implementados

### TV App (tvapp)
- Login con Spotify OAuth via WebView
- Token persistido en AsyncStorage, refresh automático cada 30min
- Pantalla Idle: cola de canciones, QR, dispositivos Spotify activos
- Pantalla Player: letras sincronizadas (LRCLIB), album art, barra de progreso
- Countdown animado (3,2,1) antes de cada canción
- Aplausos en tiempo real con animaciones (👏 flotantes + sparkles + celebración con 5 aplausos)
- Banner "A continuación" cuando queda 1 minuto
- Auto-avance de cola al terminar cada canción
- Vuelta automática a IdleScreen cuando cola vacía
- Pantalla activa siempre (FLAG_KEEP_SCREEN_ON)
- Ranking de sesión (botón menú del mando Fire TV)
- Overlay de resultado al terminar cada canción

### Web Móvil (web-mobile)
- Acceso via QR desde la TV
- Formulario de nombre para unirse
- Búsqueda de canciones via Spotify API
- Añadir canciones a la cola (límite 2 por usuario)
- Botón de aplausos 👏
- Notificación "te toca pronto" a los 35s
- Countdown personal antes de cantar
- Votación con estrellas (1-5) durante la canción
- Ventana de votación 10s al terminar la canción
- Mensaje especial para el cantante actual
- Banner de resultado de la canción anterior

### Backend (backend)
- Spotify OAuth token exchange y refresh
- Proxy de Spotify Connect API (play, pause, next, previous, search, devices)
- Gestión de cola en tiempo real
- Polling de canción actual cada 1 segundo
- Batching de aplausos (ventana de 150ms)
- Notificación al siguiente usuario (35s antes)
- Banner TV "A continuación" (60s antes)
- Auto-avance con countdown al terminar canción
- Sistema de votación por canción (estrellas + aplausos)
- Ventana de votación de 10s post-canción
- Cálculo de ranking: 70% estrellas + 30% aplausos normalizados
- Historial de canciones por cantante en la sesión

## Estructura de archivos relevantes

### tvapp/src/
```
screens/
  IdleScreen.jsx      — Cola + QR + dispositivos Spotify
  PlayerScreen.jsx    — Letras + info canción + progreso
  LoginScreen.jsx     — OAuth Spotify via WebView
  RankingScreen.jsx   — Ranking de la sesión

components/
  ApplauseOverlay.jsx — Animaciones de aplausos (clap_burst)
  CountdownOverlay.jsx — Countdown 3,2,1
  NextUpBanner.jsx    — Banner "A continuación"
  NeonBackground.jsx  — Fondo con esquinas de color (SIN animaciones)
  QueueItem.jsx       — Item de cola (React.memo)
  SongResultOverlay.jsx — Resultado al terminar canción

services/
  spotify.js          — Token management + API calls
  socket.js           — Socket.io client
  lyrics.js           — LRCLIB + parser LRC

utils/
  constants.js        — COLORS, FONTS, BACKEND_URL, SPOTIFY_CONFIG
```

### web-mobile/src/
```
screens/
  JoinScreen.jsx      — Formulario de nombre
  SearchScreen.jsx    — Búsqueda + cola + votación + aplausos

components/
  StarRating.jsx      — Componente de estrellas interactivo
  VotingWindow.jsx    — Ventana de votación post-canción
```

### backend/index.js
Archivo único con todo el servidor. Estructura principal:
- Rutas Express: /health, /auth/token, /auth/refresh, /spotify/*
- sessionData: historial de canciones y votación de la sesión
- pollCurrentTrack: polling cada 1s, auto-avance, notificaciones
- Socket.io events: register, applause, vote, add_to_queue, play_with_countdown, request_ranking, request_current_track

## Eventos Socket.io

### TV → Backend
- `register` { role: 'tv' }
- `request_current_track`
- `play_with_countdown` { track, userName }
- `request_ranking`

### Móvil → Backend
- `register` { role: 'user', name }
- `add_to_queue` { name, track }
- `applause` { name }
- `vote` { userName, stars }

### Backend → TV
- `track_update` { ...track, singerName }
- `progress_update` { progress_ms, is_playing }
- `queue_updated` { queue }
- `countdown` { count }
- `clap_burst` { count, users }
- `show_next_up` { name, track }
- `queue_empty`
- `song_result` { song }
- `ranking_data` { ranking }
- `voting_window_open` { singerName, duration }
- `voting_window_closed`

### Backend → Móvil (específico)
- `you_are_next` { track }
- `countdown_personal` { count }
- `queue_limit_reached` { message }
- `queue_add_success` { track }

## Siempre escribir el comentario para hacer el commit y push
- Yo me encargo de hacer el commit y push, sólo tienes que escribir el comentario de los cambios que estamos aplicando.

## Testing
- **Backend (integración)**: `cd backend && npm test` — 11 tests con Jest que
  levantan el servidor real con la API de Spotify mockeada (`backend/test/axiosMock.js`)
  y clientes Socket.io de prueba. Cubren auth (SESSION_SECRET), límite de cola,
  batching de aplausos, `play_with_countdown` solo desde la TV, y el flujo completo
  de votación → ventana 10s → `song_result` → ranking.
- **Web móvil (componentes)**: `cd web-mobile && npm test` — 14 tests con Vitest +
  Testing Library de `StarRating` y `VotingWindow` (incluido el mensaje del cantante
  "¡Eso fue tuyo!" y la cuenta atrás de 10s).
- **Manual end-to-end**: checklist con hardware/Spotify reales en
  [docs/TESTING_MANUAL.md](docs/TESTING_MANUAL.md) (15 secciones).

## Problemas pendientes (continuar aquí)

### 1. Estrellas en el móvil durante la canción — ✅ verificado por tests
El evento `track_update` ahora incluye `singerName` (backend/index.js). Cubierto por
el flujo de votación de `backend/test/integration.test.js` (el `track_update` emitido
trae `singerName`) y por `VotingWindow.test.jsx`. Pendiente solo confirmación visual
en sesión real (sección 8 del checklist manual).

### 2. Solape de la siguiente canción con el resultado — ✅ verificado por tests
El auto-avance espera ventana de votación (10s) + resultado antes del countdown
(~19s en `pollCurrentTrack`). La secuencia votación → `song_result` está cubierta por
`backend/test/integration.test.js`. Pendiente solo confirmación de tiempos en sesión
real (sección 11 del checklist manual).

### 3. Pendiente de confirmación visual en sesión real
La lógica está cubierta por los tests automatizados; falta validar con hardware
(ver [docs/TESTING_MANUAL.md](docs/TESTING_MANUAL.md)):
- Votación con estrellas en móvil durante canción (sección 8)
- Ventana de votación 10s post-canción (sección 9)
- Resultado en TV con pausa correcta (sección 10)
- Ranking en TV con botón menú (sección 13)
- Que el cantante ve "¡Eso fue tuyo!" en lugar de estrellas (sección 9.4)

## Próximos pasos
1. Pasar el checklist manual end-to-end en una sesión real ([docs/TESTING_MANUAL.md](docs/TESTING_MANUAL.md)).
2. Ajustes de UI (pendiente archivo .md con especificaciones)
3. Vulnerabilidades de seguridad del backend público (issue #21): ✅ **CERRADO**.
   Las 4 Vulns High están resueltas (Vuln 1 filtración del token; Vulns 2/3/4 vía el
   secreto de sesión) y el despliegue está completo: `SESSION_SECRET` definido en
   Render y validación activa, verificado contra producción el 2026-05-31 (ver
   sección "Seguridad — secreto de sesión").

### Build de producción — ✅ COMPLETADO
- Backend → Render.com (Docker) — `https://api.karaoke-onfire.danidev.eu`
- Web móvil → Netlify — `https://karaoke-onfire.danidev.eu`
- TV app → APK release instalada en el Fire TV con URLs de producción fijas
