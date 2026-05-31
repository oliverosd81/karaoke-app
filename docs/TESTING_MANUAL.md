# Checklist de verificación manual — Karaoke onFire

Pruebas end-to-end con **hardware y Spotify reales** (Fire TV + 2 móviles). Cubren
lo que los tests automatizados no pueden: reproducción real, letras, animaciones,
sincronización de tiempos y los pendientes del [AGENTS.md](../AGENTS.md).

> Las capas automatizadas (backend integración + componentes web) ya cubren la
> lógica de cola, votación, ranking, aplausos y autenticación. Esta lista valida
> la integración real. Ver `backend/test/` y `web-mobile/src/components/*.test.jsx`.

## Prerrequisitos

- [ ] Fire TV encendido con la APK de Karaoke onFire instalada.
- [ ] Cuenta de Spotify **Premium** con sesión iniciada y un dispositivo Spotify activo.
- [ ] 2 teléfonos (o teléfono + navegador en otra pestaña) para simular invitados.
- [ ] Backend de Render despierto: abrir `https://api.karaoke-onfire.danidev.eu/health`
      (devuelve `{"status":"ok"}`). El plan Free duerme tras 15 min; la 1ª petición tarda.
- [ ] Conexión a internet estable en la TV y en los móviles.

Leyenda de resultado: ✅ OK · ⚠️ con matices · ❌ falla (anotar abajo).

---

## 1. Arranque y login (TV)

| # | Paso | Resultado esperado | ✅/❌ |
|---|------|--------------------|------|
| 1.1 | Abrir la app en la TV | Carga sin crash; si no hay token, va a LoginScreen | ✅ |
| 1.2 | Login con Spotify (WebView) | OAuth completa y vuelve a la app autenticada | ✅ |
| 1.3 | Llegar a IdleScreen | Se ve el QR, la cola (vacía) y los dispositivos Spotify activos | ✅ |
| 1.4 | Versión visible | Aparece el número de versión en la TV | ✅ |

## 2. Seguridad / conexión (secreto de sesión, issue #21)

| # | Paso | Resultado esperado | ✅/❌ |
|---|------|--------------------|------|
| 2.1 | Escanear el QR con el móvil | La web abre con `?s=...` y conecta (no "Conexión rechazada") | ✅ |
| 2.2 | Abrir la web SIN el QR (URL directa `https://karaoke-onfire.danidev.eu`) | Muestra el mensaje de **conexión rechazada** (no "Conectando..." infinito) | ✅ |
| 2.3 | Recargar la pestaña tras escanear | Sigue conectada (el secreto persiste en `localStorage`) | ✅ |
| 2.4 | Versión visible en la web | Aparece el número de versión en la web móvil | ✅ |

## 3. Unirse y persistencia del nombre

| # | Paso | Resultado esperado | ✅/❌ |
|---|------|--------------------|------|
| 3.1 | Introducir nombre en JoinScreen y unirse | Pasa a SearchScreen; la TV muestra que el usuario entró | ✅ |
| 3.2 | Cambiar de app y volver a la pestaña | Reconecta y **mantiene el nombre** sin volver a pedirlo | ✅ |
| 3.3 | (Opcional, 12h) Volver al día siguiente | El nombre caducó: vuelve a pedir el nombre (TTL 12h) | ✅ |

## 4. Búsqueda y cola (límite 2 por usuario)

| # | Paso | Resultado esperado | ✅/❌ |
|---|------|--------------------|------|
| 4.1 | Buscar una canción | Aparecen resultados de Spotify con carátula | ✅ |
| 4.2 | Añadir 1 canción | Aparece en la cola de la TV y de los móviles | ✅ |
| 4.3 | Añadir una 2ª canción (mismo usuario) | Se añade (total 2 de ese usuario) | ✅ |
| 4.4 | Intentar añadir una 3ª (mismo usuario) | Banner "Ya tienes 2 canciones..." y NO se añade | ✅ |
| 4.5 | Otro usuario añade su canción | Se añade sin problema (límite es por usuario) | ✅ |

## 5. Reproducción, countdown y letras

| # | Paso | Resultado esperado | ✅/❌ |
|---|------|--------------------|------|
| 5.1 | Iniciar la primera canción desde la TV | Countdown animado 3 → 2 → 1, luego suena en Spotify | ✅ |
| 5.2 | Countdown personal en el móvil del cantante | El móvil del cantante muestra su countdown 3 → 2 → 1 | ✅ |
| 5.3 | PlayerScreen en la TV | Carátula, barra de progreso avanzando y letras sincronizadas (LRCLIB) | ✅ |
| 5.4 | Canción sin letras en LRCLIB | No crashea; muestra estado sin letras de forma elegante | ✅ |

## 6. Aplausos en tiempo real

| # | Paso | Resultado esperado | ✅/❌ |
|---|------|--------------------|------|
| 6.1 | Pulsar 👏 en un móvil | En la TV aparecen 👏 flotantes + sparkles | ✅ |
| 6.2 | Varios usuarios aplauden rápido | Se agrupan (batching 150ms) sin saturar la animación | ✅ |
| 6.3 | Ráfaga de aplausos del público (varios a la vez) | Se dispara la animación de celebración especial | 🔧 fix aplicado (disparador por ráfaga ≥ 5, antes inalcanzable) — pendiente rebuild APK + re-test |

## 7. Avisos "te toca pronto"

| # | Paso | Resultado esperado | ✅/❌ |
|---|------|--------------------|------|
| 7.1 | Faltando ~60s para terminar | La TV muestra el banner **"A continuación"** con el siguiente | |
| 7.2 | Faltando ~35s | El móvil del siguiente recibe "¡Prepárate, eres el siguiente!" | |
| 7.3 | Banner del móvil a los 5s | El banner superior se **auto-oculta** a los 5s; la tarjeta "A CONTINUACIÓN" permanece | |
| 7.4 | Al empezar la siguiente canción | La tarjeta "A CONTINUACIÓN" desaparece sola | |

## 8. Votación durante la canción (pendiente #1)

| # | Paso | Resultado esperado | ✅/❌ |
|---|------|--------------------|------|
| 8.1 | Mientras suena, en el móvil de un NO-cantante | Aparecen las estrellas para votar al cantante actual | |
| 8.2 | Votar con estrellas durante la canción | El voto se registra (la TV/contador refleja el voto) | |
| 8.3 | El móvil del **cantante actual** | NO ve estrellas para votarse a sí mismo | |

## 9. Ventana de votación 10s post-canción (pendiente #2)

| # | Paso | Resultado esperado | ✅/❌ |
|---|------|--------------------|------|
| 9.1 | Al terminar la canción | Se abre el overlay de votación (cuenta atrás 10s) en los móviles | |
| 9.2 | Barra de tiempo cambia de color | Verde >5s → naranja 3-5s → rojo <3s | |
| 9.3 | Votar dentro de la ventana | Se registra el voto y muestra "¡Voto registrado!" | |
| 9.4 | El cantante en la ventana | Ve **"¡Eso fue tuyo!"** en lugar de las estrellas (pendiente #5) | |
| 9.5 | A los 10s | La ventana se cierra sola en todos los móviles | |

## 10. Resultado de la canción (TV + móvil)

| # | Paso | Resultado esperado | ✅/❌ |
|---|------|--------------------|------|
| 10.1 | Tras cerrarse la votación | La TV muestra el overlay de resultado (estrellas medias + aplausos) | |
| 10.2 | En el móvil | Banner con el resultado de la canción anterior (se va a los ~8s) | |
| 10.3 | Pausa correcta | La siguiente canción NO empieza pisando el resultado | |

## 11. Auto-avance de la cola (timing)

| # | Paso | Resultado esperado | ✅/❌ |
|---|------|--------------------|------|
| 11.1 | Con cola pendiente, dejar terminar la canción | Secuencia: fin → votación 10s → resultado → countdown → siguiente | |
| 11.2 | Tiempo total del hueco | ~19s entre fin y arranque de la siguiente (sin solapes) | |
| 11.3 | La siguiente canción correcta | Suena la canción del primero de la cola y se le retira de la cola | |

## 12. Fin de cola y vuelta a Idle

| # | Paso | Resultado esperado | ✅/❌ |
|---|------|--------------------|------|
| 12.1 | Terminar la última canción de la cola | Tras la ventana/resultado, la TV vuelve a IdleScreen | |
| 12.2 | Móviles | Dejan de mostrar canción en curso | |

## 13. Ranking de la sesión

| # | Paso | Resultado esperado | ✅/❌ |
|---|------|--------------------|------|
| 13.1 | Pulsar el botón **menú** del mando Fire TV | Abre RankingScreen | |
| 13.2 | Orden del ranking | Ordenado por puntuación (70% estrellas + 30% aplausos) | |
| 13.3 | Detalle por cantante | Muestra sus canciones, estrellas medias y aplausos | |
| 13.4 | Cantante sin votos | Aparece con 0 sin romper el cálculo | |

## 14. Desconexión / fin de sesión

| # | Paso | Resultado esperado | ✅/❌ |
|---|------|--------------------|------|
| 14.1 | Cerrar la app TV con "Salir de la app" (RankingScreen) | `end_session` inmediato: móviles vuelven a JoinScreen, cola vacía | |
| 14.2 | Apagar la TV sin "Salir" y reabrir <5min | La cola se **preserva** (grace period); no se borró la sesión | |
| 14.3 | TV caída >5min | La sesión se limpia y los móviles vuelven a JoinScreen | |
| 14.4 | Render dormido (sin token en memoria) | Al reconectar la TV, el backend le pide el token y se recupera | |

## 15. Reconexión / rehidratación

| # | Paso | Resultado esperado | ✅/❌ |
|---|------|--------------------|------|
| 15.1 | Cerrar y reabrir el navegador del móvil a mitad de canción | Recupera nombre, cola y el botón de votar al cantante actual | |
| 15.2 | Parpadeo de wifi en la TV (corto) | Reconecta solo sin perder la sesión | |

---

## Anotaciones de la sesión

| Fecha | Versión TV / web | Incidencias (#) | Notas |
|-------|------------------|-----------------|-------|
|       |                  |                 |       |

### Bugs encontrados
1.
2.
