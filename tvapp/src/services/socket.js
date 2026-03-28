import { io } from 'socket.io-client'
import { BACKEND_URL } from '../utils/constants'
import { sendTokenToBackend } from './spotify'

let socket = null

export const connectSocket = () => {
  if (socket?.connected) return socket

  socket = io(BACKEND_URL, {
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 2000,
  })

  socket.on('connect', async () => {
    console.log('Socket conectado:', socket.id)
    socket.emit('register', { role: 'tv' })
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