require('dotenv').config()
const express = require('express')
const http = require('http')
const { Server } = require('socket.io')
const cors = require('cors')
const axios = require('axios')

const app = express()
const server = http.createServer(app)
const io = new Server(server, {
  cors: { origin: '*' }
})

app.use(cors())
app.use(express.json())

app.get('/health', (req, res) => res.json({ status: 'ok' }))

app.post('/auth/token', async (req, res) => {
  const { code } = req.body
  console.log('Código recibido:', code ? 'SI' : 'NO')
  try {
    const response = await axios.post(
      'https://accounts.spotify.com/api/token',
      new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: process.env.SPOTIFY_REDIRECT_URI,
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: `Basic ${Buffer.from(
            `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
          ).toString('base64')}`,
        },
      }
    )
    console.log('Token obtenido OK')
    res.json(response.data)
  } catch (err) {
    console.log('Error Spotify:', err.response?.data || err.message)
    res.status(400).json({ error: err.response?.data || err.message })
  }
})

app.post('/auth/refresh', async (req, res) => {
  const { refresh_token } = req.body
  try {
    const response = await axios.post(
      'https://accounts.spotify.com/api/token',
      new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token,
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: `Basic ${Buffer.from(
            `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
          ).toString('base64')}`,
        },
      }
    )
    res.json(response.data)
  } catch (err) {
    res.status(400).json({ error: err.response?.data || err.message })
  }
})

let spotifyToken = null

app.post('/spotify/token', (req, res) => {
  const { access_token } = req.body
  if (access_token) {
    spotifyToken = access_token
    console.log('Token Spotify recibido:', access_token.substring(0, 20) + '...')
  }
  res.json({ ok: true })
})

app.get('/spotify/devices', async (req, res) => {
  try {
    const response = await axios.get('https://api.spotify.com/v1/me/player/devices', {
      headers: { Authorization: `Bearer ${spotifyToken}` }
    })
    res.json(response.data)
  } catch (err) {
    res.status(400).json({ error: err.response?.data || err.message })
  }
})

app.post('/spotify/play', async (req, res) => {
  const { device_id, uri } = req.body
  try {
    await axios.put(
      `https://api.spotify.com/v1/me/player/play${device_id ? `?device_id=${device_id}` : ''}`,
      uri ? { uris: [uri] } : {},
      { headers: { Authorization: `Bearer ${spotifyToken}` } }
    )
    res.json({ ok: true })
  } catch (err) {
    res.status(400).json({ error: err.response?.data || err.message })
  }
})

app.post('/spotify/pause', async (req, res) => {
  try {
    await axios.put('https://api.spotify.com/v1/me/player/pause', {}, {
      headers: { Authorization: `Bearer ${spotifyToken}` }
    })
    res.json({ ok: true })
  } catch (err) {
    res.status(400).json({ error: err.response?.data || err.message })
  }
})

app.post('/spotify/next', async (req, res) => {
  try {
    await axios.post('https://api.spotify.com/v1/me/player/next', {}, {
      headers: { Authorization: `Bearer ${spotifyToken}` }
    })
    res.json({ ok: true })
  } catch (err) {
    res.status(400).json({ error: err.response?.data || err.message })
  }
})

app.post('/spotify/previous', async (req, res) => {
  try {
    await axios.post('https://api.spotify.com/v1/me/player/previous', {}, {
      headers: { Authorization: `Bearer ${spotifyToken}` }
    })
    res.json({ ok: true })
  } catch (err) {
    res.status(400).json({ error: err.response?.data || err.message })
  }
})

app.get('/spotify/current', async (req, res) => {
  try {
    const response = await axios.get('https://api.spotify.com/v1/me/player/currently-playing', {
      headers: { Authorization: `Bearer ${spotifyToken}` }
    })
    res.json(response.data || {})
  } catch (err) {
    res.status(400).json({ error: err.response?.data || err.message })
  }
})

app.get('/spotify/search', async (req, res) => {
  const { q } = req.query
  const token = spotifyToken || req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ error: 'No token' })
  try {
    const response = await axios.get(
      `https://api.spotify.com/v1/search?q=${encodeURIComponent(q)}&type=track&limit=10`,
      { headers: { Authorization: `Bearer ${token}` } }
    )
    res.json(response.data)
  } catch (err) {
    console.log('Search error:', JSON.stringify(err.response?.data))
    res.status(400).json({ error: err.response?.data || err.message })
  }
})

const connectedClients = {
  tv: null,
  users: [],
  queue: []
}

let lastTrackId = null
let notifiedAt60 = false
let notifiedAt35 = false
let trackEndHandled = false

const pollCurrentTrack = async () => {
  if (!spotifyToken) return
  try {
    const response = await axios.get(
      'https://api.spotify.com/v1/me/player/currently-playing',
      { headers: { Authorization: `Bearer ${spotifyToken}` } }
    )

    if (response.data && response.data.item) {
      const track = {
        id: response.data.item.id,
        name: response.data.item.name,
        artist: response.data.item.artists.map(a => a.name).join(', '),
        album: response.data.item.album.name,
        image: response.data.item.album.images[0]?.url,
        duration_ms: response.data.item.duration_ms,
        progress_ms: response.data.progress_ms,
        is_playing: response.data.is_playing,
      }

      if (track.id !== lastTrackId) {
        lastTrackId = track.id
        currentTrack = track
        notifiedAt60 = false
        notifiedAt35 = false
        trackEndHandled = false

        if (connectedClients.queue.length > 0) {
          connectedClients.queue.shift()
          io.emit('queue_updated', { queue: connectedClients.queue })
        }

        io.emit('track_update', track)
      } else {
        currentTrack = track
        io.emit('progress_update', {
          progress_ms: track.progress_ms,
          is_playing: track.is_playing,
        })

        const timeRemaining = track.duration_ms - track.progress_ms

        // Auto-avance cuando queda menos de 3 segundos
        if (
          timeRemaining <= 3000 &&
          timeRemaining > 0 &&
          !trackEndHandled &&
          track.is_playing
        ) {
          trackEndHandled = true

          if (connectedClients.queue.length > 0) {
            const nextItem = connectedClients.queue[0]
            console.log(`Auto-avance en 3s: ${nextItem.track.name}`)

            // Emitir countdown a todos
            const userSocket = connectedClients.users.find(
              u => u.name === nextItem.name
            )
            startCountdown(userSocket?.socketId)

            // Reproducir después del countdown
            setTimeout(async () => {
              try {
                const devicesResponse = await axios.get(
                  'https://api.spotify.com/v1/me/player/devices',
                  { headers: { Authorization: `Bearer ${spotifyToken}` } }
                )
                const devices = devicesResponse.data.devices || []
                const activeDevice = devices.find(d => d.is_active) || devices[0]

                if (!activeDevice) return

                await axios.put(
                  `https://api.spotify.com/v1/me/player/play?device_id=${activeDevice.id}`,
                  { uris: [nextItem.track.uri] },
                  { headers: { Authorization: `Bearer ${spotifyToken}` } }
                )
                console.log(`Reproduciendo automáticamente: ${nextItem.track.name}`)
              } catch (err) {
                console.log('Error auto-avance:', err.response?.data || err.message)
              }
            }, 4000)
          } else {
            // Cola vacía — volver a IdleScreen
            setTimeout(() => {
              io.emit('queue_empty')
            }, 2000)
          }
        }

        if (
          timeRemaining <= 60000 &&
          !notifiedAt60 &&
          connectedClients.queue.length > 0 &&
          track.is_playing
        ) {
          notifiedAt60 = true
          const nextUser = connectedClients.queue[0]
          console.log(`Show next up en TV — quedan ${Math.round(timeRemaining / 1000)}s`)
          io.emit('show_next_up', {
            name: nextUser.name,
            track: nextUser.track,
          })
        }

        if (
          timeRemaining <= 35000 &&
          !notifiedAt35 &&
          connectedClients.queue.length > 0 &&
          track.is_playing
        ) {
          notifiedAt35 = true
          const nextUser = connectedClients.queue[0]
          const userSocket = connectedClients.users.find(u => u.name === nextUser.name)
          if (userSocket) {
            console.log(`Notificando a ${nextUser.name} — quedan ${Math.round(timeRemaining / 1000)}s`)
            io.to(userSocket.socketId).emit('you_are_next', {
              track: nextUser.track,
            })
          }
        }
      }
    } else if (response.status === 204 || !response.data) {
      // No hay nada reproduciéndose
      if (connectedClients.queue.length === 0 && currentTrack) {
        currentTrack = null
        io.emit('queue_empty')
      }
    }
  } catch (err) {
    // silencioso
  }
}

setInterval(pollCurrentTrack, 1000)

const startCountdown = (targetSocketId) => {
  let count = 3
  io.emit('countdown', { count })
  if (targetSocketId) io.to(targetSocketId).emit('countdown_personal', { count })

  const interval = setInterval(() => {
    count--
    if (count > 0) {
      io.emit('countdown', { count })
      if (targetSocketId) io.to(targetSocketId).emit('countdown_personal', { count })
    } else {
      clearInterval(interval)
    }
  }, 1000)
}

  // Sistema de batching de aplausos
  let applauseBatch = {}
  let applauseBatchTimer = null

  const flushApplauseBatch = () => {
    if (Object.keys(applauseBatch).length === 0) return
    
    const totalCount = Object.values(applauseBatch).reduce((a, b) => a + b, 0)
    io.emit('clap_burst', { 
      count: totalCount,
      users: { ...applauseBatch }
    })
    
    applauseBatch = {}
    applauseBatchTimer = null
  }

io.on('connection', (socket) => {
  console.log('Cliente conectado:', socket.id)

  socket.on('applause', ({ name }) => {
    applauseBatch[name] = (applauseBatch[name] || 0) + 1

    if (!applauseBatchTimer) {
      applauseBatchTimer = setTimeout(flushApplauseBatch, 150)
    }
  })

  socket.on('register', ({ role, name }) => {
    if (role === 'tv') {
      connectedClients.tv = socket.id
      console.log('TV registrada:', socket.id)
    } else if (role === 'user') {
      connectedClients.users.push({ socketId: socket.id, name })
      console.log('Usuario registrado:', name)
      io.to(connectedClients.tv).emit('user_joined', { name })
      if (spotifyToken) {
        socket.emit('spotify_token', { token: spotifyToken })
      }
    }
  })

  socket.on('add_to_queue', ({ name, track }) => {
    const userSongsInQueue = connectedClients.queue.filter(
      item => item.name === name
    ).length

    if (userSongsInQueue >= 2) {
      socket.emit('queue_limit_reached', {
        message: 'Ya tienes 2 canciones en la cola. Espera a que suene una antes de añadir más.'
      })
      return
    }

    console.log(`${name} añadió: ${track.name}`)
    connectedClients.queue.push({ name, track })
    io.emit('queue_updated', { queue: connectedClients.queue })
    socket.emit('queue_add_success', { track })
  })

  socket.on('request_current_track', () => {
    if (currentTrack) {
      socket.emit('track_update', currentTrack)
    }
  })

  socket.on('play_with_countdown', async ({ track, userName }) => {
    const userSocket = connectedClients.users.find(u => u.name === userName)
    startCountdown(userSocket?.socketId)

    setTimeout(async () => {
      try {
        // Obtener dispositivo activo
        const devicesResponse = await axios.get(
          'https://api.spotify.com/v1/me/player/devices',
          { headers: { Authorization: `Bearer ${spotifyToken}` } }
        )
        
        const devices = devicesResponse.data.devices || []
        const activeDevice = devices.find(d => d.is_active) || devices[0]

        if (!activeDevice) {
          console.log('No hay dispositivos Spotify disponibles')
          return
        }

        await axios.put(
          `https://api.spotify.com/v1/me/player/play?device_id=${activeDevice.id}`,
          { uris: [track.uri] },
          { headers: { Authorization: `Bearer ${spotifyToken}` } }
        )
        console.log(`Reproduciendo: ${track.name} en ${activeDevice.name}`)
      } catch (err) {
        console.log('Error play:', err.response?.data || err.message)
      }
    }, 4000)
  })

  socket.on('disconnect', () => {
    connectedClients.users = connectedClients.users.filter(
      u => u.socketId !== socket.id
    )
    console.log('Cliente desconectado:', socket.id)
  })
})

const PORT = process.env.PORT || 3001
server.listen(PORT, () => console.log(`Servidor corriendo en puerto ${PORT}`))