import { useState } from 'react'
import { styles } from './JoinScreen.styles'

export default function JoinScreen({ onJoin, connected }) {
  const [name, setName] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (name.trim()) onJoin(name.trim())
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>🎤 Karaoke onFire</h1>
      <p style={styles.subtitle}>Introduce tu nombre para unirte</p>
      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          style={styles.input}
          type="text"
          placeholder="Tu nombre..."
          value={name}
          onChange={e => setName(e.target.value)}
          autoFocus
          maxLength={20}
        />
        <button
          style={{
            ...styles.button,
            opacity: name.trim() && connected ? 1 : 0.5
          }}
          type="submit"
          disabled={!name.trim() || !connected}
        >
          Unirme
        </button>
      </form>
      <p style={styles.status}>
        {connected ? '🟢 Conectado' : '🔴 Conectando...'}
      </p>
    </div>
  )
}

