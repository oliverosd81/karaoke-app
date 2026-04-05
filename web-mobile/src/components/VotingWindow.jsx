/**
 * VotingWindow.jsx — Overlay modal de votación post-canción
 *
 * Se muestra como pantalla completa encima de todo el contenido durante los
 * 10 segundos posteriores a que termine una canción. Permite a los usuarios
 * puntuar al cantante con estrellas (1-5) via el componente StarRating.
 *
 * Estructura de componentes:
 *  - VotingWindow (exportado): componente guardián que evita renders innecesarios.
 *    Solo renderiza VotingWindowInner cuando hay datos de votación. La prop `key`
 *    forzada por singerName garantiza que el estado interno se reinicia entre canciones.
 *  - VotingWindowInner (interno): lógica real del overlay con el temporizador,
 *    la barra de progreso y el formulario de estrellas.
 *
 * Comportamiento del temporizador:
 *  - Cuenta regresiva de 10 a 0 con setInterval de 1 s
 *  - La barra de progreso se actualiza con transición CSS suave (1s linear)
 *  - El color de la barra cambia: verde > 5s / naranja 3-5s / rojo < 3s
 *
 * Casos especiales:
 *  - Si el usuario es el cantante (isSinger): ve mensaje "¡Eso fue tuyo!" en lugar de estrellas
 *  - Si ya votó: ve confirmación "¡Voto registrado!" en lugar de las estrellas
 */

import { useState, useEffect, useRef } from 'react'
import StarRating from './StarRating'
import { styles } from './VotingWindow.styles'

/**
 * Componente interno con toda la lógica del overlay de votación.
 * Se separa de VotingWindow para que el `key` en el padre fuerce un
 * remount completo (y por tanto reset de estado) entre canciones.
 *
 * @param {Object}   props
 * @param {string}   props.singerName - Nombre del cantante que se está valorando
 * @param {string}   props.userName   - Nombre del usuario actual (para detectar si es el cantante)
 * @param {Function} props.onVote     - Callback que recibe las estrellas y propaga el voto
 */
function VotingWindowInner({ singerName, userName, onVote }) {
  // ── ESTADO LOCAL ──

  /** Segundos restantes para votar. Empieza en 10 y decrece hasta 0. */
  const [timeLeft, setTimeLeft] = useState(10)

  /**
   * true una vez que el usuario ha enviado su voto.
   * Reemplaza las estrellas por la confirmación de voto registrado.
   */
  const [voted, setVoted] = useState(false)

  // ── REFS ──

  /**
   * Referencia al intervalo del temporizador.
   * Se almacena en un ref (en lugar de estado) porque no necesita
   * provocar re-renders al cambiar, solo sirve para poder limpiar
   * el intervalo en el cleanup del efecto.
   */
  const intervalRef = useRef(null)

  // ── EFECTOS ──

  /**
   * Inicia la cuenta regresiva al montar el componente.
   * Se decrementa 1 segundo cada vez. Al llegar a 0 el intervalo
   * se limpia automáticamente (el backend también cierra la ventana
   * emitiendo `voting_window_closed`).
   */
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current)  /* Detener al llegar a 0 */
          return 0
        }
        return prev - 1
      })
    }, 1000)

    // Cleanup: limpiar el intervalo al desmontar el componente
    return () => clearInterval(intervalRef.current)
  }, [])

  // ── HANDLERS ──

  /**
   * Gestiona el voto del usuario:
   * propaga el número de estrellas al padre y marca el estado como votado
   * para mostrar la confirmación.
   *
   * @param {number} stars - Número de estrellas elegidas (1-5)
   */
  const handleVote = (stars) => {
    onVote(stars)
    setVoted(true)
  }

  // ── DERIVADOS ──

  /**
   * true si el usuario actual es el cantante que se está valorando.
   * En ese caso se muestra un mensaje especial en lugar del formulario de estrellas.
   */
  const isSinger = userName === singerName

  // ── RENDERIZADO ──
  return (
    <div style={styles.overlay}>
      <div style={styles.card}>

        {/* ── TEMPORIZADOR VISUAL ── */}
        {/* Barra de progreso que se reduce de derecha a izquierda durante 10 s */}
        <div style={styles.timer}>
          <div
            style={{
              ...styles.timerBar,
              /* Porcentaje de barra proporcional al tiempo restante sobre 10 s */
              width: `${(timeLeft / 10) * 100}%`,
              /* Color cambia según urgencia: verde → naranja → rojo */
              backgroundColor: timeLeft > 5 ? '#1db954' : timeLeft > 3 ? '#f59e0b' : '#e53e3e',
            }}
          />
        </div>
        {/* Contador numérico de segundos restantes */}
        <p style={styles.timeText}>{timeLeft}s</p>

        {/* ── CONTENIDO CONDICIONAL ── */}
        {isSinger ? (
          /* El cantante actual ve un mensaje especial, no las estrellas */
          <div style={styles.singerMessage}>
            <span style={styles.singerIcon}>🎤</span>
            <p style={styles.singerText}>¡Eso fue tuyo!</p>
            <p style={styles.singerSub}>Los demás te están puntuando...</p>
          </div>
        ) : (
          /* El resto de usuarios ven el formulario de votación */
          <>
            <p style={styles.title}>¿Qué te ha parecido?</p>
            {/* Nombre del cantante que se está valorando */}
            <p style={styles.singer}>🎤 {singerName}</p>
            {voted ? (
              /* Confirmación tras enviar el voto */
              <div style={styles.votedMessage}>
                <span style={styles.votedIcon}>✅</span>
                <p style={styles.votedText}>¡Voto registrado!</p>
              </div>
            ) : (
              /* Componente de estrellas para puntuar. Sin initialValue para que empiece vacío. */
              <StarRating onVote={handleVote} />
            )}
          </>
        )}
      </div>
    </div>
  )
}

/**
 * Componente guardián del overlay de votación.
 *
 * Responsabilidades:
 * - No renderizar nada si no hay ventana de votación activa
 * - Forzar remount de VotingWindowInner con `key={votingWindow.singerName}`
 *   para que el estado interno (temporizador, voted) se reinicie en cada canción
 *
 * @param {Object}      props
 * @param {Object|null} props.votingWindow  - Datos de la ventana: { singerName, duration, openedAt }
 * @param {string}      props.userName      - Nombre del usuario actual
 * @param {Function}    props.onVote        - Callback que recibe las estrellas elegidas
 */
export default function VotingWindow({ votingWindow, userName, onVote }) {
  // No renderizar el overlay si no hay ventana activa
  if (!votingWindow) return null

  return (
    <VotingWindowInner
      /* key forzado por singerName: remonta el componente en cada nueva canción,
         reseteando el temporizador y el estado de voted */
      key={votingWindow.singerName}
      singerName={votingWindow.singerName}
      userName={userName}
      onVote={onVote}
    />
  )
}
