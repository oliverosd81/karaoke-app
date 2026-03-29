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
}

export const FONTS = {
  small: 14,
  medium: 18,
  large: 24,
  xlarge: 32,
  xxlarge: 48,
}