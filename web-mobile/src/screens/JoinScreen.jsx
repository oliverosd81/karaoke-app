/**
 * JoinScreen.jsx — Pantalla de entrada a la sesión de karaoke
 *
 * Primera pantalla que ve el usuario al abrir la web móvil (normalmente
 * escaneando el QR de la TV). Muestra un formulario para introducir el
 * nombre con el que participará en la sesión.
 *
 * El botón de envío queda deshabilitado hasta que:
 *  - El campo de nombre no esté vacío
 *  - El socket esté conectado al backend (prop `connected`)
 *
 * Una vez enviado el formulario se llama a `onJoin(name)` y el componente
 * padre (App.jsx) se encarga de cambiar la pantalla a SearchScreen.
 */

import { useState } from 'react'
import { styles } from './JoinScreen.styles'
import { version as APP_VERSION } from '../../package.json'

/**
 * Pantalla de unión a la sesión.
 *
 * @param {Object}   props
 * @param {Function} props.onJoin     - Callback que recibe el nombre y registra al usuario
 * @param {boolean}  props.connected  - true si el socket está conectado al backend
 * @param {boolean}  props.authError  - true si el backend rechazó la conexión por falta de secreto (sin QR)
 */
export default function JoinScreen({ onJoin, connected, authError }) {
  // ── ESTADO LOCAL ──
  /** Valor actual del campo de texto con el nombre del usuario. */
  const [name, setName] = useState('')

  // ── HANDLERS ──

  /**
   * Maneja el envío del formulario.
   * Previene el comportamiento por defecto del navegador (recarga de página)
   * y llama a onJoin solo si el nombre no es una cadena vacía tras el trim.
   *
   * @param {React.FormEvent} e - Evento de submit del formulario
   */
  const handleSubmit = (e) => {
    e.preventDefault()
    if (name.trim()) onJoin(name.trim())
  }

  // ── RENDERIZADO ──
  return (
    <div style={styles.container}>
      {/* Título principal de la app */}
      <h1 style={styles.title}>🎤 Karaoke onFire</h1>

      {/* Instrucción breve para el usuario */}
      <p style={styles.subtitle}>Introduce tu nombre para unirte</p>

      {/* Aviso cuando el backend rechaza por falta de secreto (web abierta sin el QR) */}
      {authError && (
        <p style={styles.authError}>
          🔒 No se pudo conectar. Escanea el QR de la TV para unirte a la sesión.
        </p>
      )}

      {/* Formulario de nombre */}
      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          style={styles.input}
          type="text"
          placeholder="Tu nombre..."
          value={name}
          onChange={e => setName(e.target.value)}
          autoFocus        /* Abre el teclado automáticamente en móvil */
          maxLength={20}   /* Límite de caracteres para evitar nombres muy largos */
        />
        <button
          style={{
            ...styles.button,
            // Reducir opacidad visualmente cuando el botón está deshabilitado
            opacity: name.trim() && connected ? 1 : 0.5
          }}
          type="submit"
          disabled={!name.trim() || !connected}  /* Bloquear si sin nombre o sin conexión */
        >
          Unirme
        </button>
      </form>

      {/* Indicador de estado de conexión al backend */}
      <p style={styles.status}>
        {connected ? '🟢 Conectado' : authError ? '🔴 Sin conexión' : '🔴 Conectando...'}
      </p>

      {/* Versión de la app */}
      <p style={styles.version}>v{APP_VERSION}</p>
    </div>
  )
}
