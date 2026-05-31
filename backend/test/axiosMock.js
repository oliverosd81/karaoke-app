// Mock controlable de la API de Spotify para los tests de integración.
// El backend hace `const axios = require('axios')` y solo usa axios.get/post/put,
// así que con jest.mock('axios', () => require('./axiosMock')) interceptamos todas
// las llamadas a Spotify sin tocar ninguna cuenta real ni la red.

const state = {
  current: null, // se convierte en response.data de currently-playing (null = 204)
  devices: [{ id: 'dev1', name: 'Test Device', is_active: true }],
  playCalls: [], // { url, body } por cada PUT /play
  pauseCalls: 0,
  nextCalls: 0,
  prevCalls: 0,
}

function reset() {
  state.current = null
  state.devices = [{ id: 'dev1', name: 'Test Device', is_active: true }]
  state.playCalls = []
  state.pauseCalls = 0
  state.nextCalls = 0
  state.prevCalls = 0
}

// Construye el cuerpo de respuesta de "currently-playing" para un track dado.
// Por defecto el track está lejos del final (progress bajo, duración alta) para
// que NO se disparen las ramas de 60s/35s/3s del poll y el control sea solo por
// cambio de id de track.
function makeCurrent(id, opts = {}) {
  const { progress = 1000, duration = 200000, is_playing = true } = opts
  return {
    item: {
      id,
      name: 'Song ' + id,
      artists: [{ name: 'Artist' }],
      album: { name: 'Album', images: [{ url: 'http://img/' + id }] },
      duration_ms: duration,
    },
    progress_ms: progress,
    is_playing,
  }
}

const notFound = (method, url) =>
  Object.assign(new Error(`unmocked ${method} ${url}`), { response: { status: 404 } })

async function get(url) {
  if (url.includes('currently-playing')) {
    if (!state.current) return { status: 204, data: '' }
    return { status: 200, data: state.current }
  }
  if (url.includes('/me/player/devices')) {
    return { status: 200, data: { devices: state.devices } }
  }
  if (url.includes('/v1/search')) {
    return { status: 200, data: { tracks: { items: [] } } }
  }
  throw notFound('GET', url)
}

async function post(url) {
  if (url.includes('accounts.spotify.com')) {
    return {
      status: 200,
      data: { access_token: 'mock-access', refresh_token: 'mock-refresh', expires_in: 3600 },
    }
  }
  if (url.includes('/me/player/next')) { state.nextCalls++; return { status: 200, data: {} } }
  if (url.includes('/me/player/previous')) { state.prevCalls++; return { status: 200, data: {} } }
  throw notFound('POST', url)
}

async function put(url, body) {
  if (url.includes('/me/player/play')) { state.playCalls.push({ url, body }); return { status: 200, data: {} } }
  if (url.includes('/me/player/pause')) { state.pauseCalls++; return { status: 200, data: {} } }
  throw notFound('PUT', url)
}

module.exports = { get, post, put, __state: state, __reset: reset, __makeCurrent: makeCurrent }
