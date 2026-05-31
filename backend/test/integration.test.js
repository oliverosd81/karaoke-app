// Tests de integración del backend de Karaoke onFire.
//
// Levantan el servidor REAL (backend/index.js) con la API de Spotify mockeada
// (test/axiosMock.js) y conectan clientes Socket.io de verdad para ejercitar la
// lógica crítica end-to-end: autenticación, cola, aplausos, votación y ranking.
// No tocan ninguna cuenta de Spotify ni el backend de producción.

// El env DEBE estar puesto antes de requerir index.js (lee dotenv y arranca el
// servidor al importarse).
process.env.SESSION_SECRET = 'test-secret'
process.env.PORT = '3199'
process.env.SPOTIFY_REDIRECT_URI = 'http://localhost/cb'
process.env.SPOTIFY_CLIENT_ID = 'cid'
process.env.SPOTIFY_CLIENT_SECRET = 'csec'
process.env.ALLOWED_ORIGINS = '*'

jest.mock('axios', () => require('./axiosMock'))

const axiosMock = require('./axiosMock')
const { connect, waitConnect, once, never, sleep, http, waitForHealth } = require('./helpers')

const SECRET = 'test-secret'
let openSockets = []

// Conecta un socket autenticado y lo registra para cierre automático tras el test.
async function authed() {
  const s = connect({ secret: SECRET })
  openSockets.push(s)
  await waitConnect(s)
  return s
}

// Conecta + registra un cliente con un rol concreto.
async function register(role, name) {
  const s = await authed()
  s.emit('register', { role, name })
  await sleep(80) // dejar que el backend procese el register
  return s
}

// Reinicia el estado del servidor entre tests vía el evento end_session
// (vacía cola, sessionData, votingSong y la lista de usuarios) y resetea el mock.
async function resetServer() {
  const ctrl = await authed()
  const ended = once(ctrl, 'session_ended', 2000).catch(() => {})
  ctrl.emit('end_session')
  await ended
  axiosMock.__reset()
}

beforeAll(async () => {
  require('../index.js')
  await waitForHealth()
})

afterEach(async () => {
  for (const s of openSockets) { try { s.close() } catch (_) {} }
  openSockets = []
  await sleep(50)
})

// ─────────────────────────────────────────────────────────────────────────────
describe('Autenticación (SESSION_SECRET)', () => {
  test('GET /health responde 200', async () => {
    const r = await http('GET', '/health')
    expect(r.status).toBe(200)
    expect(r.json).toEqual({ status: 'ok' })
  })

  test('/spotify/* sin cabecera x-session-secret → 401', async () => {
    const r = await http('GET', '/spotify/devices')
    expect(r.status).toBe(401)
  })

  test('/spotify/* con cabecera correcta → 200', async () => {
    const r = await http('GET', '/spotify/devices', { headers: { 'x-session-secret': SECRET } })
    expect(r.status).toBe(200)
    expect(r.json.devices).toBeDefined()
  })

  test('handshake del socket SIN secreto → rechazado', async () => {
    const s = connect(undefined)
    openSockets.push(s)
    await expect(waitConnect(s)).rejects.toThrow(/unauthorized/)
  })

  test('handshake del socket con secreto FALSO → rechazado', async () => {
    const s = connect({ secret: 'mal' })
    openSockets.push(s)
    await expect(waitConnect(s)).rejects.toThrow(/unauthorized/)
  })

  test('handshake del socket con secreto correcto → conecta', async () => {
    const s = await authed()
    expect(s.connected).toBe(true)
  })
})

// ─────────────────────────────────────────────────────────────────────────────
describe('Cola — límite de 2 canciones por usuario', () => {
  beforeEach(resetServer)

  test('permite 2 y rechaza la 3ª con queue_limit_reached', async () => {
    const user = await register('user', 'Lucia')

    const up1 = once(user, 'queue_updated')
    user.emit('add_to_queue', { name: 'Lucia', track: { id: 't1', name: 'Tema 1', uri: 'uri:1' } })
    expect((await up1).queue.length).toBe(1)

    const up2 = once(user, 'queue_updated')
    user.emit('add_to_queue', { name: 'Lucia', track: { id: 't2', name: 'Tema 2', uri: 'uri:2' } })
    expect((await up2).queue.length).toBe(2)

    const limit = once(user, 'queue_limit_reached')
    user.emit('add_to_queue', { name: 'Lucia', track: { id: 't3', name: 'Tema 3', uri: 'uri:3' } })
    const msg = await limit
    expect(msg.message).toMatch(/2 canciones/i)
  })
})

// ─────────────────────────────────────────────────────────────────────────────
describe('Aplausos — batching en ventana de 150ms', () => {
  beforeEach(resetServer)

  test('agrupa varios aplausos en un único clap_burst con la suma', async () => {
    const tv = await register('tv')
    const ana = await register('user', 'Ana')
    const beto = await register('user', 'Beto')

    const burst = once(tv, 'clap_burst', 2000)
    ana.emit('applause', { name: 'Ana' })
    ana.emit('applause', { name: 'Ana' })
    beto.emit('applause', { name: 'Beto' })

    const data = await burst
    expect(data.count).toBe(3)
    expect(data.users).toEqual({ Ana: 2, Beto: 1 })
  })
})

// ─────────────────────────────────────────────────────────────────────────────
describe('play_with_countdown — solo la TV puede iniciar reproducción', () => {
  beforeEach(resetServer)

  test('un móvil (no TV) NO dispara countdown', async () => {
    await register('tv')
    const user = await register('user', 'Mara')
    user.emit('play_with_countdown', { track: { uri: 'uri:x' }, userName: 'Mara' })
    await expect(never(user, 'countdown', 800)).resolves.toBeUndefined()
  })

  test('la TV registrada SÍ dispara countdown (3,2,1)', async () => {
    const tv = await register('tv')
    await register('user', 'Mara')
    const cd = once(tv, 'countdown', 2000)
    tv.emit('play_with_countdown', { track: { uri: 'uri:x' }, userName: 'Mara' })
    expect((await cd).count).toBe(3)
  })
})

// ─────────────────────────────────────────────────────────────────────────────
describe('Votación y ranking (flujo completo dirigido por el poll)', () => {
  beforeEach(resetServer)

  test('vota → cantante no se autovota → ventana 10s → resultado → ranking', async () => {
    // Cargar el token para que pollCurrentTrack empiece a consultar el mock.
    const tok = await http('POST', '/spotify/token', {
      headers: { 'x-session-secret': SECRET },
      body: { access_token: 'mock-access' },
    })
    expect(tok.status).toBe(200)

    const tv = await register('tv')
    const ana = await register('user', 'Ana')   // cantante
    const beto = await register('user', 'Beto') // votante

    // Ana añade su canción a la cola.
    const trackId = 'voteA_' + Date.now()
    const queued = once(ana, 'queue_updated')
    ana.emit('add_to_queue', { name: 'Ana', track: { id: trackId, name: 'Balada', uri: 'uri:bal' } })
    await queued

    // El poll detecta el cambio de track → arranca el seguimiento de la canción.
    const trackUpd = once(tv, 'track_update', 4000)
    axiosMock.__state.current = axiosMock.__makeCurrent(trackId)
    const tu = await trackUpd
    expect(tu.singerName).toBe('Ana')

    // Beto vota 5 estrellas.
    const v1 = once(tv, 'vote_update', 2000)
    beto.emit('vote', { userName: 'Beto', stars: 5 })
    expect((await v1).voteCount).toBe(1)

    // Ana (cantante) intenta autovotarse → se ignora (sigue en 1).
    ana.emit('vote', { userName: 'Ana', stars: 1 })
    await expect(never(tv, 'vote_update', 600)).resolves.toBeUndefined()

    // Cambiar de track → se abre la ventana de votación de la canción de Ana.
    const windowOpen = once(tv, 'voting_window_open', 4000)
    const result = once(tv, 'song_result', 13000)
    axiosMock.__state.current = axiosMock.__makeCurrent('otro_' + Date.now())
    expect((await windowOpen).singerName).toBe('Ana')

    // A los 10s se cierra la ventana y se emite el resultado.
    const song = (await result).song
    expect(song.singerName).toBe('Ana')
    expect(song.avgStars).toBe(5)
    expect(song.totalVotes).toBe(1)

    // El ranking refleja a Ana: score = (5/5)*70 + min(0/50,1)*30 = 70.
    const ranking = once(tv, 'ranking_data', 2000)
    tv.emit('request_ranking')
    const data = (await ranking).ranking
    const anaRow = data.find((r) => r.singerName === 'Ana')
    expect(anaRow).toBeDefined()
    expect(anaRow.avgStars).toBe(5)
    expect(anaRow.score).toBe(70)
  }, 30000)
})
