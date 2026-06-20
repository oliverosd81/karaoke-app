# Changelog

Todas las modificaciones relevantes de **Karaoke onFire** se documentan en este archivo.

El formato sigue las pautas de [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y este proyecto se adhiere a [Versionado Semántico](https://semver.org/lang/es/).

## [Unreleased]

### Pendiente
- Mover el estado en memoria del backend (cola, ranking, sessionData) a Redis/Upstash para permitir reinicios sin perder sesión.
- Convertir la web móvil en PWA instalable.

---

## [1.0.13] — 2026-06-20

Actualización de dependencias para resolver alertas de seguridad de Dependabot. Solo cambian los `package-lock.json` (dependencias transitivas dentro de los rangos ya declarados); no se modifica ningún `package.json` ni la lógica de la app.

### Seguridad
- **TV app — `ws` (HIGH)**: agotamiento de memoria (DoS) por fragmentos/chunks diminutos. Resuelto al actualizar la cadena de `socket.io-client`: `engine.io-client` → `ws@8.21.0` (fuera del rango vulnerable `8.0.0–8.20.1`). En React Native `socket.io-client` usa el `WebSocket` nativo, por lo que la exposición real era baja, pero se cierra la alerta.
- **TV app — `joi` (MODERATE)**: `RangeError` no capturado ante input profundamente anidado vía esquemas recursivos `link()`. Actualizado a `joi@17.13.4`.
- **Web móvil — `@babel/core` (LOW)**: lectura arbitraria de archivos vía comentario `sourceMappingURL` (solo build/dev). Actualizado a `@babel/core@7.29.7`. `npm audit` en `web-mobile/` queda en **0 vulnerabilidades**.
- **TV app — `concurrent-ruby` (HIGH + 2 LOW, `Gemfile`)**: livelock de `AtomicReference#update` con `Float::NAN` (`GHSA-h8w8-99g7-qmvj`) y dos fallos de los locks read/write. Se relaja el pin `< 1.3.4` a `>= 1.3.7`; el pin existía por el crash "uninitialized constant Logger" de CocoaPods, ya mitigado por la gema `logger` declarada en el mismo `Gemfile`. Solo afecta al toolchain de iOS/CocoaPods (el despliegue es Android/APK).

### Notas
- El bump de `ws` en `tvapp` toca el bundle nativo: requiere rebuild del APK para llegar al Fire TV.
- Tests verificados tras los cambios: web móvil 14/14 (Vitest). Backend sin cambios.
- **Pendiente (dev-only)**: `js-yaml` (`GHSA-h67p-54hq-rp68`, DoS) en la cadena de jest/babel de `backend/` y `tvapp/`. La versión parcheada (`4.2.0`) es un salto mayor sobre la `3.x` que usan `@istanbuljs/load-nyc-config` e instrumentación de cobertura (API `safeLoad` eliminada), por lo que forzarla vía `overrides` rompería los tests. Se espera que jest/istanbul actualicen su dependencia upstream.

---

## [1.0.12] — 2026-05-31

Se arregla la animación de celebración de aplausos en la TV y se añade cobertura de tests automatizados (backend y web móvil) más un checklist de pruebas manuales.

### Corregido
- **TV app — `ApplauseOverlay`**: la animación de celebración especial (emojis grandes 🎉🎊🥳) no se disparaba nunca. La condición exigía que **un mismo usuario** acumulara 5 aplausos dentro de la ventana de batching de 150 ms del backend, que se vacía cada 150 ms — inalcanzable tocando la pantalla. Ahora se dispara cuando la **ráfaga** (`count` del `clap_burst`, suma de todos los usuarios en la ventana) supera `CELEBRATION_BURST_THRESHOLD` (5): el momento "the crowd goes wild" cuando varios invitados aplauden a la vez. Umbral extraído a constante ajustable.

### Añadido
- **Testing — Backend**: suite de integración con Jest (`backend/test/`) que levanta el servidor real con la API de Spotify mockeada y clientes Socket.io de prueba. Cubre autenticación (`SESSION_SECRET`), límite de cola por usuario, batching de aplausos, `play_with_countdown` solo desde la TV y el flujo completo de votación → ventana 10 s → `song_result` → ranking (11 tests). `npm test` en `backend/`.
- **Testing — Web móvil**: tests de componentes con Vitest + Testing Library (`StarRating`, `VotingWindow`), incluido el mensaje del cantante "¡Eso fue tuyo!" y la cuenta atrás de 10 s (14 tests). `npm test` en `web-mobile/`.
- **Testing — Manual**: checklist de verificación end-to-end con hardware/Spotify reales en `docs/TESTING_MANUAL.md` (15 secciones).

### Documentación
- **AGENTS.md**: el issue #21 (seguridad del backend público) pasa a **cerrado** — verificado contra producción el 2026-05-31 que `SESSION_SECRET` está activo en Render (HTTP y socket rechazan sin el secreto). Nueva sección "Testing" y reclasificación de los pendientes #1/#2 como verificados por tests.
- **README**: las "Planned Features" se marcan como entregadas (todas implementadas) y se amplían las secciones de Features; nueva sección "Testing"; la sección "Security" refleja que el secreto de sesión ya está desplegado y activo. Badge de versión `1.0.8 → 1.0.12`.

### Cambiado
- **Bump versiones**: TV app `1.0.7 → 1.0.8` (`versionCode 8 → 9`). Backend y web móvil sin cambios de runtime (solo se añadió tooling de tests como `devDependencies`).

---

## [1.0.11] — 2026-05-30

El banner "eres el siguiente" de la web móvil se cierra solo a los 5 s.

### Cambiado
- **Web móvil**: el banner superior "¡Prepárate, eres el siguiente!" ahora se auto-oculta a los **5 s** (antes solo se cerraba con la ✕). Se separó su visibilidad en un estado propio (`showNextBanner`) para no afectar a la tarjeta persistente "A CONTINUACIÓN" del contenido, que sigue ligada a `isNext`.
- **Bump versiones**: Web móvil `1.0.6 → 1.0.7`.

---

## [1.0.10] — 2026-05-30

Mejora de UX en la conexión de la web y se muestra la versión de la app en TV y web.

### Añadido
- **Web móvil**: cuando el backend rechaza el handshake por falta de secreto de sesión (al abrir la web sin escanear el QR, p. ej. desde el ordenador), la `JoinScreen` ahora muestra un mensaje claro — *"🔒 No se pudo conectar. Escanea el QR de la TV para unirte"* — en lugar de quedarse en "Conectando..." indefinidamente. Se distingue el error `unauthorized` de los cortes transitorios (Render Free despertando) leyendo `err.message` del evento `connect_error`.
- **TV app**: la `IdleScreen` muestra la versión de la app (`vX.Y.Z`) en la esquina inferior derecha.
- **Web móvil**: la `JoinScreen` muestra la versión de la app en la esquina inferior derecha.

### Cambiado
- **Bump versiones**: Web móvil `1.0.5 → 1.0.6`, TV app `1.0.6 → 1.0.7` (`versionCode 7 → 8`).

---

## [1.0.9] — 2026-05-30

El nombre del invitado en la web móvil ahora caduca a las 12 h.

### Corregido
- **Web móvil**: el nombre se guardaba en `localStorage` sin expiración, así que persistía indefinidamente. Si la sesión terminaba con el móvil ya desconectado, el evento `session_ended` no llegaba y el nombre nunca se borraba: al escanear el QR días después, el invitado entraba auto-registrado con el nombre de una fiesta anterior, sin pasar por la pantalla de nombre. Ahora el nombre se guarda junto a una marca de tiempo (`{ name, ts }`) y se descarta pasadas **12 h** (`loadStoredName`/`saveStoredName`); los valores antiguos en texto plano también se descartan. El `localStorage` del secreto de sesión (`karaoke_secret`) no se ve afectado.

### Cambiado
- **Bump versiones**: Web móvil `1.0.4 → 1.0.5`.

---

## [1.0.8] — 2026-05-30

Cierra las 3 vulnerabilidades High restantes del backend público (issue #21) introduciendo un **secreto de sesión** compartido que autentica las superficies HTTP y Socket.io.

### Seguridad
- **Backend (Vuln 2 — High, `broken_authentication`)**: las rutas `/spotify/*` (`play`, `pause`, `next`, `previous`, `devices`, `current`, `search`) estaban expuestas en internet sin autenticación; cualquiera podía controlar la reproducción del dueño con `curl`. **Fix**: middleware `requireSessionSecret` que exige la cabecera `x-session-secret` en todas las rutas `/spotify/*`.
- **Backend (Vuln 3 — High, `session_takeover`)**: `POST /spotify/token` aceptaba un `access_token` arbitrario sin auth, permitiendo inyectar el token del atacante o romper la sesión. **Fix**: queda cubierto por el mismo middleware `requireSessionSecret`.
- **Backend (Vuln 4 — High, `authorization_bypass`)**: el handler Socket.io `play_with_countdown` no comprobaba el origen; cualquier socket podía reproducir URIs arbitrarias saltándose la cola. **Fix**: `if (socket.id !== connectedClients.tv) return` (mismo patrón que `disconnect`), más validación del handshake del socket vía `io.use()` que exige el secreto en `handshake.auth.secret`.
- **Modelo de confianza**: el secreto lo lleva la TV en su build (`tvapp/.env` → `@env`) y los invitados lo reciben en la URL del QR (`?s=...`), que la web persiste en `localStorage`. Un atacante anónimo que nunca vio el QR no obtiene el secreto. El backend hace **fail-open** si `SESSION_SECRET` no está definido, para permitir un despliegue por fases.

### Cambiado
- **Backend**: nueva env var `SESSION_SECRET` (documentada en `render.yaml`). Definirla **activa** la autenticación; hacerlo solo tras desplegar la TV y la web con el secreto.
- **TV app**: `tvapp/.env` incorpora `SESSION_SECRET`; el secreto se envía en el handshake del socket y en la cabecera `x-session-secret` de las llamadas `/spotify/*`; el QR de `IdleScreen` ahora codifica `?s=<secreto>`.
- **Web móvil**: lee el secreto de `?s=` (lo persiste en `localStorage`), lo manda en el handshake del socket y en la búsqueda.
- **Bump versiones**: Backend `1.0.6 → 1.0.7`, Web móvil `1.0.3 → 1.0.4`, TV app `1.0.5 → 1.0.6` (`versionCode 6 → 7`).

> **Despliegue por fases (orden obligatorio):** 1) desplegar backend (sin la env var aún → fail-open), 2) rebuild + reinstalar el APK de la TV con `SESSION_SECRET`, 3) deploy de la web, 4) definir `SESSION_SECRET` en Render (idéntico al de la TV) para activar la validación.

---

## [1.0.7] — 2026-05-30

Corrige la primera de las 4 vulnerabilidades High detectadas en el backend público (issue #21): la filtración del access token de Spotify a través de Socket.io.

### Seguridad
- **Backend / Web móvil (Vuln 1 — High, `data_exposure`)**: el handler `register` emitía `socket.emit('spotify_token', { token })` a cualquier cliente que se registrara como `role: 'user'`. Como el backend está expuesto en internet sin autenticación, cualquiera podía conectarse al socket, registrarse y recibir el access token del dueño de la TV (con scopes de email, perfil, `streaming` y `user-modify-playback-state`), pudiendo leer su perfil y controlar su reproducción durante la vida del token. **Fix**: se elimina el evento `spotify_token`; el móvil ya no maneja el token y busca exclusivamente a través del proxy `/spotify/search`, que usa el token global server-side sin exponerlo. Además, `/spotify/search` deja de aceptar un token vía header `Authorization` para evitar la inyección de tokens arbitrarios.

### Cambiado
- **Documentación**: `AGENTS.md` actualizado al estado real del proyecto (todo en producción: backend en Render, web móvil en Netlify, TV app instalada como APK en el Fire TV); se retiran las IPs y comandos de desarrollo local como flujo principal y el evento `spotify_token` de la lista de eventos Socket.io.
- **Bump versiones**: Backend `1.0.5 → 1.0.6`, Web móvil `1.0.2 → 1.0.3`. La TV app se queda en 1.0.5 (sin cambios de código).

---

## [1.0.6] — 2026-05-24

Renovación automática del token de Spotify cuando caduca (cada 1 h).

### Corregido
- **Backend / TV**: el token de Spotify caduca a la hora y el backend recibía `401 The access token expired` indefinidamente en `pollCurrentTrack` y `/spotify/search`, hasta que la TV refrescaba por su `setInterval` de 30 min — el refresh de la TV no siempre llegaba a tiempo si los intervalos quedaban descoordinados. Ahora el backend reacciona a cualquier 401 emitiendo `request_token` a la TV (con throttle de 5 s), y la TV refresca el token vía `refreshAccessToken()` antes de reenviarlo. Las búsquedas y el polling vuelven a funcionar en segundos sin intervención.

### Cambiado
- **Bump versiones**: Backend `1.0.4 → 1.0.5`, TV app `1.0.4 → 1.0.5` (`versionCode 5 → 6`).

---

## [1.0.5] — 2026-05-24

Rehidratación del estado de sesión en la web móvil al cerrar y reabrir el navegador.

### Corregido
- **Web móvil**: cuando un invitado cerraba la pestaña/navegador y la reabría, Socket.io le asignaba un nuevo `socket.id` y se re-registraba correctamente con su nombre desde `localStorage`, pero perdía el estado `currentSinger` (se inicializaba a `null`). El botón de votar al cantante actual desaparecía hasta el siguiente cambio de canción. Ahora la web emite `request_current_track` al conectarse y el backend responde con la canción en curso **incluyendo `singerName`**, restaurando el botón de votar al instante.
- **Backend**: el handler `request_current_track` emitía el track sin `singerName`. Cualquier cliente que rehidratara su estado vía esa ruta no podía saber quién estaba cantando. Ahora incluye `singerName` leído de `sessionData.currentSong`.

### Cambiado
- **Bump versiones**: Backend `1.0.3 → 1.0.4`, Web móvil `1.0.1 → 1.0.2`. La TV app se queda en 1.0.4 (sin cambios).

---

## [1.0.4] — 2026-05-24

Hace la sesión robusta frente a reinicios del backend (deploys, sleep de Render Free) y separa el cierre voluntario del automático.

### Cambiado
- **Backend**: el grace period de desconexión de la TV pasa de **15 s a 5 min**. Antes, cualquier interrupción mayor de 15 s — incluido un redeploy de Render — limpiaba toda la cola y forzaba a los invitados a registrarse de nuevo. Con 5 min, los reinicios típicos (~30-60 s) pasan desapercibidos.
- **Backend**: el código de limpieza está extraído en una función `endSession()` reutilizable (cola, `sessionData`, `users`, `session_ended`).

### Añadido
- **Backend**: nuevo evento `end_session` para que la TV pueda terminar la sesión inmediatamente sin esperar al grace period. Útil para cierres voluntarios.
- **TV app — RankingScreen**: el botón "Salir de la app" ahora emite `end_session` al backend justo antes de `BackHandler.exitApp()`. Resultado: los móviles vuelven a `JoinScreen` instantáneamente cuando el dueño de la sesión cierra la TV de forma explícita.

### Cambiado
- **Bump versiones**: TV app `1.0.3 → 1.0.4` (`versionCode 4 → 5`), Backend `1.0.2 → 1.0.3`.

---

## [1.0.3] — 2026-05-24

Resiliencia ante reinicios del backend (Render Free duerme tras 15 min de inactividad y pierde el token de Spotify en memoria).

### Añadido
- **Backend**: nuevo evento `request_token` que se emite a la TV cuando se registra y el backend no tiene token de Spotify guardado. Antes había que cerrar y reabrir la TV app manualmente para recuperar el polling tras un redeploy o un wake-up.
- **TV app — `socket.js`**: listener de `request_token` que llama a `sendTokenToBackend()` y reenvía el token desde `AsyncStorage`.

### Corregido
- **TV app**: al iniciar una canción tras un reinicio del backend, la TV se quedaba en la IdleScreen porque el backend no recibía `track_update` (no podía polear Spotify sin token). Con el nuevo handshake automático, este escenario se recupera solo en cuanto la TV vuelve a conectarse al socket.

### Cambiado
- **Bump versiones**: TV app `1.0.2 → 1.0.3` (`versionCode 3 → 4`), Backend `1.0.1 → 1.0.2`.

---

## [1.0.2] — 2026-05-24

Fin de sesión coordinado entre la TV y los móviles, y método claro para salir de la app.

### Añadido
- **TV app — RankingScreen**: dos botones grandes navegables con el D-pad: **"Volver al karaoke"** (cierra el ranking) y **"Salir de la app"** (ejecuta `BackHandler.exitApp()`). Antes el cierre dependía del botón MENÚ del mando, que en algunos modelos de Fire TV no dispara `hardwareBackPress` y dejaba al usuario atrapado en el ranking sin saber cómo salir.
- **Backend**: nuevo evento `session_ended` emitido cuando la TV no reconecta en la ventana de gracia de 15 s. Además del `queue_updated` con cola vacía, ahora vacía `connectedClients.users` y notifica a todos los móviles.
- **Web móvil**: listener de `session_ended` que borra `localStorage.karaoke_username`, resetea todo el estado de sesión y devuelve al usuario a `JoinScreen`. Cierra el karaoke como una unidad: cuando la TV se apaga, todos los participantes salen también.

### Cambiado
- **Bump versiones**: TV app `1.0.1 → 1.0.2` (`versionCode 2 → 3`), Backend `1.0.0 → 1.0.1`, Web móvil `1.0.0 → 1.0.1`.
- **TV app — RankingScreen**: el texto inferior cambia de _"Pulsa MENÚ para cerrar"_ a _"También puedes pulsar ATRÁS para volver"_ (el botón ATRÁS sí funciona, MENÚ no lo capturaba la app).

---

## [1.0.1] — 2026-05-24

Pulido post-despliegue: branding de la TV app y dos fixes detectados al probar en producción.

### Añadido
- **TV app**: nombre `Karaoke onFire` en el launcher del Fire TV (antes mostraba `tvapp`).
- **TV app**: icono propio (rosa neón con "K") en las 5 densidades de `mipmap` y banner 320×180 para la tarjeta del Fire TV (gradiente oscuro con "Karaoke" en blanco y "onFire" en cian neón).
- **TV app**: parche en el WebView de Spotify (`LoginScreen.jsx`) que inyecta `tabindex` y un outline rosa visible para que el D-pad del mando pueda navegar por el formulario de login.
- **Backend**: limpieza automática de la cola y `sessionData` cuando el cliente TV se desconecta. Aplica una ventana de gracia de 15 s para tolerar parpadeos de wifi: si la TV reconecta antes, se preserva la sesión.

### Corregido
- **TV app**: las letras se quedaban congeladas en la primera línea a partir de la segunda canción. Causa: varios componentes hacían `socket.off('evento')` sin pasar la referencia del handler, lo que eliminaba **todos** los listeners del evento — incluido el de `PlayerScreen` que mueve las letras. El `<ProgressBar key={track.id}>` se remontaba al cambiar canción y disparaba el bug. Arreglado en `ProgressBar.jsx`, `PlayerScreen.jsx`, `App.tsx`, `ApplauseOverlay.jsx`, `CountdownOverlay.jsx` y `NextUpBanner.jsx` (todos los `socket.off` ahora reciben la referencia exacta del handler).

### Cambiado
- **TV app**: bump `versionName` `1.0.0 → 1.0.1` y `versionCode 1 → 2`. Backend y web móvil siguen en 1.0.0 (no recibieron cambios).

---

## [1.0.0] — 2026-05-24

Primera versión pública estable. Despliegue a producción de las tres apps.

### Añadido
- **Backend** publicado en **Render Free**, expuesto en `https://api.karaoke-onfire.danidev.eu` con TLS automático. El servicio se duerme tras 15 min de inactividad y despierta con el primer request (~30-50 s).
- **Web móvil** publicada en **Netlify**, dominio `https://karaoke-onfire.danidev.eu`.
- **TV app**: APK firmada con keystore de release dedicado, instalable en Fire TV vía `adb`.
- `backend/Dockerfile` + `.dockerignore` para el deploy en Render.
- `render.yaml` en la raíz del repo (Infrastructure as Code para Render).
- `backend/.env.example` documentando todas las variables (`PORT`, `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REDIRECT_URI`, `ALLOWED_ORIGINS`).
- `web-mobile/.env.example` con `VITE_BACKEND_URL`.
- `netlify.toml` en la raíz del repo con `base = "web-mobile"`, build de Vite y redirect SPA `/* → /index.html 200`.
- `signingConfigs.release` en `tvapp/android/app/build.gradle` leyendo credenciales desde `~/.gradle/gradle.properties` (fuera del repo).

### Cambiado
- **Bump 1.0.0** en las tres apps (TV 0.7.3 → 1.0.0, Web 0.7.1 → 1.0.0, Backend 0.5.1 → 1.0.0).
- Backend: CORS y Socket.io ya no aceptan `origin: '*'`; leen `ALLOWED_ORIGINS` (coma-separados) desde el entorno.
- Backend: declarado `engines.node >= 20.0.0` (la imagen Docker usa `node:20-alpine`).
- Web móvil: la URL del backend se inyecta vía `import.meta.env.VITE_BACKEND_URL` con fallback a `192.168.0.23:3001` para dev local.
- TV app: `BACKEND_URL` y `WEB_URL` apuntan a las URLs HTTPS de producción.
- TV app: `versionName` actualizado a `"1.0.0"` en `build.gradle`.
- TV app (`AndroidManifest.xml`): `usesCleartextTraffic="false"` — ya no necesitamos HTTP plano porque el backend sirve HTTPS.

### Seguridad
- Spotify Client Secret deja de viajar con cualquier artefacto distribuido: vive únicamente en las variables de entorno del backend en Render.
- CORS cerrado al dominio público de la web móvil.

---

## [0.7.0] — 2026-05-23

### Añadido
- **web-mobile**: la tab *Sesión* ahora muestra la cola completa de canciones con el nombre del dueño de cada una.

---

## [0.6.0] — 2026-05-20

### Seguridad
- Resueltas las vulnerabilidades reportadas por `npm audit` en los tres proyectos (`backend`, `web-mobile`, `tvapp`).

### Mantenimiento (dependencias)
- `postcss` 8.5.8 → 8.5.15 en `/web-mobile` (#18).
- `follow-redirects` 1.15.11 → 1.16.0 en `/web-mobile` y `/backend` (#9, #10).
- `vite` 8.0.3 → 8.0.5 en `/web-mobile` (#5).
- `fast-xml-parser` 5.5.9 → 5.8.0 en `/tvapp` (#11).
- `axios` 1.13.6 → 1.15.2 en `/web-mobile` y `/backend` (#12, #13).
- `@babel/plugin-transform-modules-systemjs` actualizado a 7.29.4 en `/tvapp` (#15).
- `brace-expansion` 5.0.5 → 5.0.6 en `/tvapp` y `/backend` (#16, #17).

---

## [0.5.0] — 2026-04-07

### Rendimiento
- **tvapp**: optimización de `PlayerScreen` y `ApplauseOverlay` (menos re-renders, animaciones nativas).

### Mantenimiento
- Actualización de `.gitignore`.

---

## [0.4.0] — 2026-04-05

### Añadido
- **web-mobile**: persistencia de la sesión de usuario en `localStorage`.
- **web-mobile**: bottom navigation de 4 tabs.
- **tvapp**: focus states visuales en componentes navegables con el mando.
- **docs**: comentarios en español en todo el código del proyecto.

### Corregido
- **tvapp**: visibilidad del foco en Fire TV (elementos con foco eran difíciles de identificar).

---

## [0.3.0] — 2026-04-02 → 2026-04-04

### Añadido
- **Sistema de votación completo**:
  - Votación con estrellas (1-5) durante la canción desde el móvil.
  - Ventana de votación de 10 s al terminar cada canción.
  - Overlay de resultado de la canción en la TV.
  - Ranking de sesión accesible con el botón menú del mando Fire TV.
  - Mensaje especial para el cantante actual ("¡Eso fue tuyo!") en lugar de las estrellas.

### Corregido
- Timing del auto-avance ajustado para esperar la ventana de votación (10 s) + resultado en TV (6 s).
- Glitch de animación en el countdown.
- Lógica de seguimiento de la cola y de la canción actual.
- Restaurados imports de `COLORS` eliminados al extraer estilos.
- Avisos de VS Code resueltos.

---

## [0.2.0] — 2026-03-29 → 2026-04-01

### Añadido
- **tvapp**: countdown animado (3, 2, 1) antes de cada canción.
- **tvapp**: banner "A continuación" en pantalla cuando queda poco tiempo.
- **móvil → TV**: usuarios pueden mandar aplausos en tiempo real con animaciones (👏 flotantes, sparkles y celebración con 5 aplausos).
- **móvil**: aviso al próximo usuario cuando es su turno de cantar (35 s antes).
- **móvil**: límite de canciones por usuario en la cola (2 máximo).
- **tvapp**: mejoras generales de UI.
- **tvapp**: pantalla activa permanentemente para evitar el salvapantallas en Fire TV (`FLAG_KEEP_SCREEN_ON`).

### Rendimiento
- Optimización de animaciones y reducción de re-renders en la app de Fire TV (`useNativeDriver: true` en todas las animaciones).

### Corregido
- Ajustes finos del countdown y de la lógica de `axios`.
- Bugs menores varios.

### Seguridad
- Alerta resuelta: upgrade de `activesupport` a la versión 7.2.3.1 (o superior).

---

## [0.1.0] — 2026-03-28 → 2026-03-29

### Añadido — Versión inicial
- **Backend** (Node.js + Express + Socket.io en puerto 3001):
  - Spotify OAuth: intercambio y refresh de tokens.
  - Proxy de Spotify Connect API (play, pause, next, previous, search, devices).
  - Gestión de cola en tiempo real.
  - Polling de la canción actual cada 1 s.
  - Batching de aplausos (ventana de 150 ms).
- **TV App** (React Native — react-native-tvos):
  - Login con Spotify OAuth vía WebView.
  - Token persistido en `AsyncStorage` con refresh automático cada 30 min.
  - Pantalla *Idle*: cola de canciones, código QR y lista de dispositivos Spotify activos.
  - Pantalla *Player*: letras sincronizadas (LRCLIB), album art y barra de progreso.
  - Auto-avance de cola al terminar cada canción y vuelta a *Idle* cuando la cola se vacía.
- **Web móvil** (React + Vite en puerto 5173):
  - Acceso mediante QR desde la TV.
  - Formulario de nombre para unirse a la sesión.
  - Búsqueda de canciones vía Spotify API.
  - Añadir canciones a la cola.

### Corregido
- Errores en la emisión de tracks.
- Ajustes de IP de los dispositivos en desarrollo.
- Ajuste visual y secuencial de las letras en pantalla.

[Unreleased]: https://github.com/oliverosd81/karaoke-app/compare/v1.0.12...HEAD
[1.0.12]: https://github.com/oliverosd81/karaoke-app/compare/v1.0.11...v1.0.12
[1.0.11]: https://github.com/oliverosd81/karaoke-app/compare/v1.0.10...v1.0.11
[1.0.10]: https://github.com/oliverosd81/karaoke-app/compare/v1.0.9...v1.0.10
[1.0.9]: https://github.com/oliverosd81/karaoke-app/compare/v1.0.8...v1.0.9
[1.0.8]: https://github.com/oliverosd81/karaoke-app/compare/v1.0.7...v1.0.8
[1.0.7]: https://github.com/oliverosd81/karaoke-app/compare/v1.0.6...v1.0.7
[1.0.6]: https://github.com/oliverosd81/karaoke-app/compare/v1.0.5...v1.0.6
[1.0.5]: https://github.com/oliverosd81/karaoke-app/compare/v1.0.4...v1.0.5
[1.0.4]: https://github.com/oliverosd81/karaoke-app/compare/v1.0.3...v1.0.4
[1.0.3]: https://github.com/oliverosd81/karaoke-app/compare/v1.0.2...v1.0.3
[1.0.2]: https://github.com/oliverosd81/karaoke-app/compare/v1.0.1...v1.0.2
[1.0.1]: https://github.com/oliverosd81/karaoke-app/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/oliverosd81/karaoke-app/compare/3477cb6...v1.0.0
[0.7.0]: https://github.com/oliverosd81/karaoke-app/compare/7364c74...3477cb6
[0.6.0]: https://github.com/oliverosd81/karaoke-app/compare/9b707e9...7364c74
[0.5.0]: https://github.com/oliverosd81/karaoke-app/compare/6c88f3c...9b707e9
[0.4.0]: https://github.com/oliverosd81/karaoke-app/compare/03c9191...6c88f3c
[0.3.0]: https://github.com/oliverosd81/karaoke-app/compare/1c18cf5...03c9191
[0.2.0]: https://github.com/oliverosd81/karaoke-app/compare/ee12005...1c18cf5
[0.1.0]: https://github.com/oliverosd81/karaoke-app/releases/tag/ee12005
