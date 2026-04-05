export const BACKEND_URL = 'http://192.168.0.23:3001'
import { SPOTIFY_CLIENT_ID } from '@env'

export const SPOTIFY_CONFIG = {
  clientId: SPOTIFY_CLIENT_ID,
  redirectUri: 'mykaraokeapp://callback',
  scopes: [
    'streaming',
    'user-read-playback-state',
    'user-modify-playback-state',
    'user-read-currently-playing',
    'user-read-email',
    'user-read-private',
  ],
}

// === DESIGN SYSTEM: Kinetic Neon Pulse ===
export const COLORS = {
  // Backgrounds
  background: '#0e0e14',
  surface: '#13131a',           // surfaceContainerLow
  surfaceLight: '#191920',      // surfaceContainer

  // Primary: Electric Pink
  primary: '#ff7cf5',
  primaryDark: '#ff51fa',

  // Text
  text: '#f3eff9',
  textSecondary: '#acaab2',
  textMuted: '#76747c',

  // Semantic
  accent: '#ff7cf5',
  accentLight: '#ff51fa',
  error: '#ff6e84',
  errorContainer: '#a70138',
  warning: '#69fd5d',

  // Neon palette (Kinetic Neon Pulse)
  neonPink: '#ff7cf5',          // Electric Pink (primary)
  neonCyan: '#00fbfb',          // Cyan (secondary)
  neonPurple: '#ff7cf5',        // → Electric Pink
  neonYellow: '#69fd5d',        // → Lime Green (tertiary)
  neonBlue: '#00fbfb',          // → Cyan
  neonGreen: '#69fd5d',         // Lime Green (tertiary)

  // Extended surface tokens
  surfaceContainer: '#191920',
  surfaceContainerHigh: '#1f1f27',
  surfaceContainerHighest: '#25252e',
  surfaceContainerLow: '#13131a',
  surfaceBright: '#2b2b35',
  surfaceVariant: '#25252e',
  outline: '#76747c',
  outlineVariant: '#48474e',

  // Gradient helpers
  gradientStart: '#1a001a',
  gradientEnd: '#0e0e14',
  gradientPink: '#2a0a1a',
  gradientCyan: '#0a1a2a',
}

export const FONTS = {
  small: 14,
  medium: 18,
  large: 24,
  xlarge: 32,
  xxlarge: 48,
}

// Neon gradient presets (Kinetic Neon Pulse)
export const NEON_GRADIENTS = {
  pinkCyan: ['#ff7cf5', '#00fbfb'],
  purplePink: ['#ff7cf5', '#ff51fa'],
  greenCyan: ['#69fd5d', '#00fbfb'],
  rainbow: ['#ff7cf5', '#69fd5d', '#00fbfb', '#ff51fa', '#69fd5d'],
}

// Animation durations
export const ANIMATIONS = {
  particleFloat: 8000,
  pulse: 1500,
  glow: 2000,
  sparkle: 3000,
}
