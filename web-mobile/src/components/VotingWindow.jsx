import { useState, useEffect, useRef } from 'react'
import StarRating from './StarRating'
import { styles } from './VotingWindow.styles'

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

