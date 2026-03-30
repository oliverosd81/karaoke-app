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

export const COLORS = {
  // Base colors
  background: '#0a0a0f',
  surface: '#12121a',
  surfaceLight: '#1e1e2e',
  primary: '#1db954',
  primaryDark: '#158a3e',
  text: '#ffffff',
  textSecondary: '#b3b3b3',
  textMuted: '#666680',
  accent: '#7c3aed',
  accentLight: '#a855f7',
  error: '#e53e3e',
  warning: '#f59e0b',

  // Neon colors for karaoke club theme
  neonPink: '#ff2d55',
  neonCyan: '#00f5ff',
  neonPurple: '#bf5af2',
  neonYellow: '#ffd60a',
  neonBlue: '#0a84ff',
  neonGreen: '#30d158',

  // Gradient colors
  gradientStart: '#1a0033',
  gradientEnd: '#0a0a1a',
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

// Neon text gradient presets
export const NEON_GRADIENTS = {
  pinkCyan: ['#ff2d55', '#00f5ff'],
  purplePink: ['#bf5af2', '#ff2d55'],
  greenCyan: ['#1db954', '#00f5ff'],
  rainbow: ['#ff2d55', '#ffd60a', '#30d158', '#00f5ff', '#bf5af2'],
}

// Animation durations
export const ANIMATIONS = {
  particleFloat: 8000,
  pulse: 1500,
  glow: 2000,
  sparkle: 3000,
}