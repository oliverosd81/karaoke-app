import { useState } from 'react'

export default function StarRating({ onVote, disabled = false, initialValue = 0 }) {
  const [selected, setSelected] = useState(initialValue)
  const [hovered, setHovered] = useState(0)

  const handleVote = (stars) => {
    if (disabled) return
    setSelected(stars)
    onVote(stars)
  }

  return (
    <div style={styles.container}>
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          style={{
            ...styles.star,
            color: star <= (hovered || selected) ? '#FFD700' : '#444',
            transform: star <= (hovered || selected) ? 'scale(1.2)' : 'scale(1)',
            cursor: disabled ? 'default' : 'pointer',
          }}
          onClick={() => handleVote(star)}
          onMouseEnter={() => !disabled && setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          disabled={disabled}
        >
          ★
        </button>
      ))}
      {selected > 0 && (
        <span style={styles.label}>
          {selected === 1 ? 'Puede mejorar' :
           selected === 2 ? 'Regular' :
           selected === 3 ? 'Bien' :
           selected === 4 ? 'Muy bien' :
           '¡Increíble!'}
        </span>
      )}
    </div>
  )
}

const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  star: {
    fontSize: '2.5rem',
    background: 'none',
    border: 'none',
    padding: '4px',
    transition: 'transform 0.15s ease, color 0.15s ease',
    lineHeight: 1,
  },
  label: {
    color: '#FFD700',
    fontSize: '0.9rem',
    fontWeight: 'bold',
    width: '100%',
    textAlign: 'center',
    marginTop: '4px',
  },
}