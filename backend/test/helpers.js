// Utilidades compartidas por los tests de integración.
const { io } = require('socket.io-client')

const BASE = 'http://localhost:3199'

// Conecta un cliente Socket.io al backend de prueba. `auth` es el objeto que va
// en el handshake (p. ej. { secret: 'test-secret' }).
function connect(auth) {
  return io(BASE, { transports: ['websocket'], reconnection: false, forceNew: true, auth })
}

// Resuelve cuando el socket conecta; rechaza si el handshake es rechazado.
function waitConnect(socket) {
  return new Promise((resolve, reject) => {
    socket.once('connect', () => resolve(socket))
    socket.once('connect_error', (err) => reject(err))
  })
}

// Espera el primer `event` o rechaza por timeout.
function once(socket, event, timeout = 4000) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout esperando ' + event)), timeout)
    socket.once(event, (data) => { clearTimeout(t); resolve(data) })
  })
}

// Resuelve si el `event` NO llega en `ms`; rechaza si llega (assert de "nunca").
function never(socket, event, ms = 700) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(resolve, ms)
    socket.once(event, (data) => { clearTimeout(t); reject(new Error('llegó evento inesperado: ' + event)) })
  })
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// HTTP helper (no usa axios porque axios está mockeado en los tests).
async function http(method, path, { headers = {}, body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body ? JSON.stringify(body) : undefined,
  })
  let json = null
  try { json = await res.json() } catch (_) { /* respuestas sin cuerpo */ }
  return { status: res.status, json }
}

// Espera a que /health responda 200 (el servidor terminó de arrancar).
async function waitForHealth(retries = 40) {
  for (let i = 0; i < retries; i++) {
    try {
      const r = await http('GET', '/health')
      if (r.status === 200) return
    } catch (_) { /* aún arrancando */ }
    await sleep(100)
  }
  throw new Error('el backend no respondió en /health a tiempo')
}

module.exports = { BASE, connect, waitConnect, once, never, sleep, http, waitForHealth }
