/**
 * constants.js
 *
 * Módulo de constantes globales de la aplicación Karaoke onFire (TV).
 * Centraliza URLs, configuración de Spotify, sistema de diseño (colores,
 * tipografía, gradientes) y duraciones de animación usadas en toda la app.
 *
 * Sistema de diseño: "Kinetic Neon Pulse" — estética oscura con acentos neón.
 */

// ── URL DEL BACKEND ──────────────────────────────────────────────────────────
// URL del servidor Node.js + Socket.io.
// En producción (APK release): Fly.io con TLS automático.
// En desarrollo local, cambiar temporalmente a 'http://192.168.0.23:3001'
// (recordá restaurarla antes de generar un build release).
export const BACKEND_URL = 'https://api.karaoke-onfire.danidev.eu'

// ── IMPORTACIÓN DE VARIABLES DE ENTORNO ─────────────────────────────────────
// El Client ID de Spotify y el secreto de sesión se leen desde tvapp/.env vía
// react-native-dotenv (módulo '@env'). Recordá rebuildear el APK tras cambiarlos.
import { SPOTIFY_CLIENT_ID, SESSION_SECRET as ENV_SESSION_SECRET } from '@env'

// ── SECRETO DE SESIÓN ────────────────────────────────────────────────────────
// Credencial compartida con el backend (Vulns 2/3/4, issue #21). Se envía en el
// handshake del socket y en la cabecera 'x-session-secret' de las llamadas
// /spotify/*, y se inyecta en la URL del QR para autorizar a los invitados.
// DEBE coincidir con la env var SESSION_SECRET del backend en Render.
export const SESSION_SECRET = ENV_SESSION_SECRET

// ── CONFIGURACIÓN DE SPOTIFY OAUTH ──────────────────────────────────────────
/**
 * Parámetros necesarios para el flujo OAuth 2.0 de Spotify.
 * - clientId: clave pública de la app registrada en Spotify Developer Dashboard
 * - redirectUri: deep link personalizado que captura el código de autorización
 * - scopes: permisos solicitados al usuario para controlar la reproducción y leer datos
 */
export const SPOTIFY_CONFIG = {
  clientId: SPOTIFY_CLIENT_ID,
  redirectUri: 'mykaraokeapp://callback',
  scopes: [
    'streaming',                    // Reproducción de audio con Web Playback SDK (no usado en Fire TV, incluido por compatibilidad)
    'user-read-playback-state',     // Leer estado actual de reproducción (pausa, pista, progreso)
    'user-modify-playback-state',   // Controlar reproducción (play, pause, next, prev, seek)
    'user-read-currently-playing',  // Leer la canción que se está reproduciendo en este momento
    'user-read-email',              // Leer email del usuario (requerido para identificar la cuenta)
    'user-read-private',            // Leer datos privados del perfil (necesario para Premium check)
  ],
}

// ── SISTEMA DE COLORES: Kinetic Neon Pulse ───────────────────────────────────
/**
 * Paleta de colores del sistema de diseño "Kinetic Neon Pulse".
 * Fondo muy oscuro con acentos eléctricos en rosa neón, cian y lima.
 *
 * Estructura:
 * - Backgrounds: fondos y superficies en escala de oscuros
 * - Primary: rosa eléctrico, color principal de la marca
 * - Text: jerarquía de texto (principal, secundario, silenciado)
 * - Semantic: alias semánticos para accent, error y warning
 * - Neon palette: colores brillantes para efectos de luz
 * - Extended surface tokens: sistema de elevación de superficies
 * - Gradient helpers: colores de inicio/fin para gradientes lineales
 */
export const COLORS = {
  // ── Fondos ──────────────────────────────────────────────────────────────
  background: '#0e0e14',           // Fondo base de la app (negro azulado profundo)
  surface: '#13131a',              // surfaceContainerLow — fondo de tarjetas sutiles
  surfaceLight: '#191920',         // surfaceContainer — ligeramente más claro que surface

  // ── Primary: Rosa eléctrico ──────────────────────────────────────────────
  primary: '#ff7cf5',              // Color principal — usado en botones y destacados
  primaryDark: '#ff51fa',          // Variante más intensa del primary (hover / pressed)

  // ── Jerarquía de texto ───────────────────────────────────────────────────
  text: '#f3eff9',                 // Texto principal (blanco suave)
  textSecondary: '#acaab2',        // Texto secundario (gris claro)
  textMuted: '#76747c',            // Texto silenciado / subtítulos / placeholders

  // ── Semánticos ───────────────────────────────────────────────────────────
  accent: '#ff7cf5',               // Alias de primary para contextos de acento
  accentLight: '#ff51fa',          // Alias de primaryDark para variante luminosa
  error: '#ff6e84',                // Color de error (rojo rosado)
  errorContainer: '#a70138',       // Fondo de contenedor de error (rojo oscuro)
  warning: '#69fd5d',              // Color de advertencia (lima — inusual, coherente con la paleta neón)

  // ── Paleta neón ──────────────────────────────────────────────────────────
  neonPink: '#ff7cf5',             // Rosa eléctrico — color dominante de efectos de luz
  neonCyan: '#00fbfb',             // Cian brillante — color secundario de efectos de luz
  neonPurple: '#ff7cf5',           // Alias → Rosa eléctrico (purple se mapea a pink en este diseño)
  neonYellow: '#69fd5d',           // Lima brillante — usado en puntuaciones y rankings
  neonBlue: '#00fbfb',             // Alias → Cian (blue se mapea a cyan en este diseño)
  neonGreen: '#69fd5d',            // Lima verde — color terciario de la paleta neón

  // ── Tokens de elevación de superficies ───────────────────────────────────
  // Progresión de claro a más claro, siguiendo el sistema Material Design adaptado
  surfaceContainer: '#191920',         // Nivel 1 de elevación
  surfaceContainerHigh: '#1f1f27',     // Nivel 2 — tarjetas y paneles principales
  surfaceContainerHighest: '#25252e',  // Nivel 3 — elementos focalizados / encima
  surfaceContainerLow: '#13131a',      // Nivel 0 — casi igual al background
  surfaceBright: '#2b2b35',            // Superficie brillante para estados activos
  surfaceVariant: '#25252e',           // Variante de superficie para chips y badges
  outline: '#76747c',                  // Borde estándar
  outlineVariant: '#48474e',           // Borde sutil / divisores

  // ── Helpers para gradientes ───────────────────────────────────────────────
  gradientStart: '#1a001a',        // Inicio de gradiente oscuro rosado
  gradientEnd: '#0e0e14',          // Fin de gradiente (fondo base)
  gradientPink: '#2a0a1a',         // Fondo rosado muy oscuro para gradientes con acento pink
  gradientCyan: '#0a1a2a',         // Fondo cian muy oscuro para gradientes con acento cyan
}

// ── ESCALA TIPOGRÁFICA ───────────────────────────────────────────────────────
/**
 * Tamaños de fuente en píxeles usados en toda la app.
 * Se usa por nombre semántico (small, medium…) para mantener consistencia.
 */
export const FONTS = {
  small: 14,    // Etiquetas, hints, metadata secundaria
  medium: 18,   // Texto de interfaz general, botones, descripciones
  large: 24,    // Títulos de sección, nombres de canciones en listas
  xlarge: 32,   // Titulares secundarios, nombre del cantante en resultado
  xxlarge: 48,  // Título principal de pantalla (ej: "Karaoke onFire")
}

// ── GRADIENTES NEÓN PREDEFINIDOS ─────────────────────────────────────────────
/**
 * Presets de gradientes lineales usando la paleta neón.
 * Cada valor es un array de colores compatible con LinearGradient.
 * Nota: LinearGradient no se usa directamente en tvapp actualmente,
 * pero los presets están disponibles para uso futuro.
 */
export const NEON_GRADIENTS = {
  pinkCyan: ['#ff7cf5', '#00fbfb'],                               // Rosa → Cian
  purplePink: ['#ff7cf5', '#ff51fa'],                             // Rosa claro → Rosa intenso
  greenCyan: ['#69fd5d', '#00fbfb'],                              // Lima → Cian
  rainbow: ['#ff7cf5', '#69fd5d', '#00fbfb', '#ff51fa', '#69fd5d'], // Arcoíris neón
}

// ── DURACIONES DE ANIMACIÓN ──────────────────────────────────────────────────
/**
 * Duraciones estándar en milisegundos para animaciones recurrentes.
 * Centralizar aquí facilita ajustar el ritmo general sin tocar cada componente.
 */
export const ANIMATIONS = {
  particleFloat: 8000,  // Duración del ciclo de partículas flotantes (8s)
  pulse: 1500,          // Pulso de brillo (glow rápido, 1.5s por ciclo)
  glow: 2000,           // Pulso de glow lento (2s por ciclo, usado en títulos)
  sparkle: 3000,        // Duración de partícula sparkle individual (3s)
}
