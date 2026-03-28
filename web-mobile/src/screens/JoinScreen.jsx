import { useState } from 'react'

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

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#0a0a0f',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    gap: '20px',
  },
  title: {
    color: '#ffffff',
    fontSize: '2rem',
    margin: 0,
  },
  subtitle: {
    color: '#b3b3b3',
    fontSize: '1rem',
    margin: 0,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    width: '100%',
    maxWidth: '320px',
  },
  input: {
    padding: '14px 16px',
    borderRadius: '12px',
    border: '1px solid #333',
    backgroundColor: '#12121a',
    color: '#ffffff',
    fontSize: '1rem',
    outline: 'none',
  },
  button: {
    padding: '14px',
    borderRadius: '12px',
    border: 'none',
    backgroundColor: '#1db954',
    color: '#ffffff',
    fontSize: '1rem',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  status: {
    color: '#666680',
    fontSize: '0.8rem',
    margin: 0,
  },
}