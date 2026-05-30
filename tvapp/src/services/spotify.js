import AsyncStorage from '@react-native-async-storage/async-storage'
import { BACKEND_URL, SPOTIFY_CONFIG, SESSION_SECRET } from '../utils/constants'

// Cabecera de autenticación exigida por el backend en todas las rutas /spotify/*
// (Vulns 2/3, issue #21). Sin ella el backend responde 401 cuando SESSION_SECRET
// está activo en producción.
const SESSION_HEADER = { 'x-session-secret': SESSION_SECRET }

const STORAGE_KEYS = {
  accessToken: 'spotify_access_token',
  refreshToken: 'spotify_refresh_token',
  expiresAt: 'spotify_expires_at',
}

export const saveTokens = async ({ access_token, refresh_token, expires_in }) => {
  const expiresAt = Date.now() + expires_in * 1000
  await AsyncStorage.setItem(STORAGE_KEYS.accessToken, access_token)
  await AsyncStorage.setItem(STORAGE_KEYS.expiresAt, String(expiresAt))
  if (refresh_token) {
    await AsyncStorage.setItem(STORAGE_KEYS.refreshToken, refresh_token)
  }
}

export const getAccessToken = async () => {
  const accessToken = await AsyncStorage.getItem(STORAGE_KEYS.accessToken)
  const expiresAt = await AsyncStorage.getItem(STORAGE_KEYS.expiresAt)
  if (!accessToken) return null
  if (Date.now() > Number(expiresAt) - 60000) {
    return await refreshAccessToken()
  }
  return accessToken
}

export const refreshAccessToken = async () => {
  const refreshToken = await AsyncStorage.getItem(STORAGE_KEYS.refreshToken)
  if (!refreshToken) return null
  const response = await fetch(`${BACKEND_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refreshToken }),
  })
  const data = await response.json()
  if (data.access_token) {
    await saveTokens(data)
    return data.access_token
  }
  return null
}

export const exchangeCodeForToken = async (code) => {
  const response = await fetch(`${BACKEND_URL}/auth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  })
  const data = await response.json()
  if (data.access_token) {
    await saveTokens(data)
  }
  return data
}

export const sendTokenToBackend = async () => {
  const token = await getAccessToken()
  if (!token) return
  await fetch(`${BACKEND_URL}/spotify/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...SESSION_HEADER },
    body: JSON.stringify({ access_token: token }),
  })
}

export const getDevices = async () => {
  const response = await fetch(`${BACKEND_URL}/spotify/devices`, { headers: SESSION_HEADER })
  return response.json()
}

export const playTrack = async (uri, device_id) => {
  await fetch(`${BACKEND_URL}/spotify/play`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...SESSION_HEADER },
    body: JSON.stringify({ uri, device_id }),
  })
}

export const pausePlayback = async () => {
  await fetch(`${BACKEND_URL}/spotify/pause`, { method: 'POST', headers: SESSION_HEADER })
}

export const nextTrack = async () => {
  await fetch(`${BACKEND_URL}/spotify/next`, { method: 'POST', headers: SESSION_HEADER })
}

export const previousTrack = async () => {
  await fetch(`${BACKEND_URL}/spotify/previous`, { method: 'POST', headers: SESSION_HEADER })
}

export const getCurrentTrack = async () => {
  const response = await fetch(`${BACKEND_URL}/spotify/current`, { headers: SESSION_HEADER })
  return response.json()
}

export const searchTracks = async (query) => {
  const response = await fetch(
    `${BACKEND_URL}/spotify/search?q=${encodeURIComponent(query)}`,
    { headers: SESSION_HEADER },
  )
  return response.json()
}

export const clearTokens = async () => {
  await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS))
}

export const getAuthUrl = () => {
  const scopes = SPOTIFY_CONFIG.scopes.join(' ')
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: SPOTIFY_CONFIG.clientId,
    scope: scopes,
    redirect_uri: SPOTIFY_CONFIG.redirectUri,
  })
  return `https://accounts.spotify.com/authorize?${params}`
}