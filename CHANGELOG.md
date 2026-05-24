# Changelog

Todas las modificaciones relevantes de **Karaoke onFire** se documentan en este archivo.

El formato sigue las pautas de [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y este proyecto se adhiere a [Versionado Semántico](https://semver.org/lang/es/).

## [Unreleased]

### Pendiente
- Completar pruebas del sistema de votación (estrellas, ventana 10s, resultado TV, ranking, mensaje al cantante).
- Ajustes finales de UI (pendiente especificación).
- Build de producción: Backend (Railway/Render), Web móvil (Netlify), TV app (APK con URLs fijas).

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

[Unreleased]: https://github.com/oliverosd81/karaoke-app/compare/3477cb6...HEAD
[0.7.0]: https://github.com/oliverosd81/karaoke-app/compare/7364c74...3477cb6
[0.6.0]: https://github.com/oliverosd81/karaoke-app/compare/9b707e9...7364c74
[0.5.0]: https://github.com/oliverosd81/karaoke-app/compare/6c88f3c...9b707e9
[0.4.0]: https://github.com/oliverosd81/karaoke-app/compare/03c9191...6c88f3c
[0.3.0]: https://github.com/oliverosd81/karaoke-app/compare/1c18cf5...03c9191
[0.2.0]: https://github.com/oliverosd81/karaoke-app/compare/ee12005...1c18cf5
[0.1.0]: https://github.com/oliverosd81/karaoke-app/releases/tag/ee12005
