import { useState, useEffect, useRef } from 'react'
import StarRating from './StarRating'

function VotingWindowInner({ singerName, userName, onVote }) {
  const [timeLeft, setTimeLeft] = useState(10)
  const [voted, setVoted] = useState(false)
  const intervalRef = useRef(null)

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(intervalRef.current)
  }, [])

  const handleVote = (stars) => {
    onVote(stars)
    setVoted(true)
  }

  const isSinger = userName === singerName

  return (
    <div style={styles.overlay}>
      <div style={styles.card}>
        <div style={styles.timer}>
          <div
            style={{
              ...styles.timerBar,
              width: `${(timeLeft / 10) * 100}%`,
              backgroundColor: timeLeft > 5 ? '#1db954' : timeLeft > 3 ? '#f59e0b' : '#e53e3e',
            }}
          />
        </div>
        <p style={styles.timeText}>{timeLeft}s</p>

        {isSinger ? (
          <div style={styles.singerMessage}>
            <span style={styles.singerIcon}>🎤</span>
            <p style={styles.singerText}>¡Eso fue tuyo!</p>
            <p style={styles.singerSub}>Los demás te están puntuando...</p>
          </div>
        ) : (
          <>
            <p style={styles.title}>¿Qué te ha parecido?</p>
            <p style={styles.singer}>🎤 {singerName}</p>
            {voted ? (
              <div style={styles.votedMessage}>
                <span style={styles.votedIcon}>✅</span>
                <p style={styles.votedText}>¡Voto registrado!</p>
              </div>
            ) : (
              <StarRating onVote={handleVote} />
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default function VotingWindow({ votingWindow, userName, onVote }) {
  if (!votingWindow) return null

  return (
    <VotingWindowInner
      key={votingWindow.singerName}
      singerName={votingWindow.singerName}
      userName={userName}
      onVote={onVote}
    />
  )
}

const styles = {
  overlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.92)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3000,
    padding: '24px',
  },
  card: {
    backgroundColor: '#12121a',
    borderRadius: '20px',
    padding: '32px 24px',
    width: '100%',
    maxWidth: '340px',
    border: '1px solid rgba(255,255,255,0.1)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
  },
  timer: {
    width: '100%',
    height: '6px',
    backgroundColor: '#1e1e2e',
    borderRadius: '3px',
    overflow: 'hidden',
  },
  timerBar: {
    height: '100%',
    borderRadius: '3px',
    transition: 'width 1s linear, background-color 0.3s ease',
  },
  timeText: {
    color: '#666680',
    fontSize: '0.8rem',
    margin: 0,
    alignSelf: 'flex-end',
  },
  title: {
    color: '#ffffff',
    fontSize: '1.3rem',
    fontWeight: 'bold',
    margin: 0,
    textAlign: 'center',
  },
  singer: {
    color: '#1db954',
    fontSize: '1.1rem',
    margin: 0,
    fontWeight: 'bold',
  },
  singerMessage: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
    padding: '16px 0',
  },
  singerIcon: { fontSize: '3rem' },
  singerText: {
    color: '#ffffff',
    fontSize: '1.3rem',
    fontWeight: 'bold',
    margin: 0,
  },
  singerSub: {
    color: '#b3b3b3',
    fontSize: '0.9rem',
    margin: 0,
    textAlign: 'center',
  },
  votedMessage: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
  },
  votedIcon: { fontSize: '2.5rem' },
  votedText: {
    color: '#1db954',
    fontSize: '1.1rem',
    fontWeight: 'bold',
    margin: 0,
  },
}