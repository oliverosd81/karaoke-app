import { BACKEND_URL } from '../utils/constants'

export const getLyrics = async (trackName, artistName, albumName, duration) => {
  try {
    const headers = {
      'User-Agent': 'KaraokeOnFire/1.0.0 (https://github.com/oliverosd81/karaoke-app)'
    }

    const params = new URLSearchParams({
      track_name: trackName,
      artist_name: artistName,
      album_name: albumName || '',
      duration: Math.floor(duration / 1000),
    })

    // Intentar exact match primero
    let response = await fetch(`https://lrclib.net/api/get?${params}`, { headers })
    
    if (response.ok) {
      const data = await response.json()
      if (data.syncedLyrics) return parseLRC(data.syncedLyrics)
      if (data.plainLyrics) return parsePlainLyrics(data.plainLyrics)
    }

    // Fallback a search si falla (por diferencias en album o duracion)
    const searchParams = new URLSearchParams({
      track_name: trackName,
      artist_name: artistName,
    })
    
    response = await fetch(`https://lrclib.net/api/search?${searchParams}`, { headers })
    
    if (response.ok) {
      const results = await response.json()
      if (results && results.length > 0) {
        // Priorizar el primer resultado con syncedLyrics
        const withSynced = results.find(r => r.syncedLyrics)
        if (withSynced) return parseLRC(withSynced.syncedLyrics)
        
        const withPlain = results.find(r => r.plainLyrics)
        if (withPlain) return parsePlainLyrics(withPlain.plainLyrics)
      }
    }

    return null
  } catch (err) {
    console.log('Error lyrics:', err.message)
    return null
  }
}

const parseLRC = (lrc) => {
  const lines = lrc.split('\n')
  const result = []
  for (const line of lines) {
    const match = line.match(/\[(\d{2}):(\d{2})\.(\d{2,3})\](.*)/)
    if (match) {
      const minutes = parseInt(match[1])
      const seconds = parseInt(match[2])
      const ms = parseInt(match[3].padEnd(3, '0'))
      const time = (minutes * 60 + seconds) * 1000 + ms
      const text = match[4].trim()
      if (text) result.push({ time, text })
    }
  }
  return result
}

const parsePlainLyrics = (plain) => {
  return plain.split('\n')
    .filter(line => line.trim())
    .map((text, i) => ({ time: i * 3000, text }))
}