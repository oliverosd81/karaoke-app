import { io } from 'socket.io-client'
import { BACKEND_URL, SESSION_SECRET } from '../utils/constants'
import { sendTokenToBackend, refreshAccessToken } from './spotify'

let socket = null

export const connectSocket = () => {
  if (socket?.connected) return socket

  socket = io(BACKEND_URL, {
    transports: ['websocket'],
    // Secreto de sesión validado por io.use() en el backend (Vulns 1/4)
    auth: { secret: SESSION_SECRET },
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 2000,
  })

  socket.on('connect', async () => {
    console.log('Socket conectado:', socket.id)
    socket.emit('register', { role: 'tv' })
    await sendTokenToBackend()
  })

  // El backend pide el token cuando lo perdió (reinicio, sleep en Render Free)
  // o cuando Spotify lo rechaza con 401 (token caducado tras 1h). En el segundo
  // caso forzamos refresh para que el nuevo token sea válido — sin esto el
  // backend recibiría el mismo token caducado en bucle.
  socket.on('request_token', async () => {
    console.log('Backend pidió token de Spotify — refrescando y reenviando')
    await refreshAccessToken()
    await sendTokenToBackend()
  })

  socket.on('disconnect', () => {
    console.log('Socket desconectado')
  })

  socket.on('connect_error', (err) => {
    console.log('Error de conexión:', err.message)
  })

  return socket
}

export const getSocket = () => socket

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}