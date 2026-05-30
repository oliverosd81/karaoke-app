/**
 * JoinScreen.styles.js — Estilos de la pantalla de entrada (JoinScreen)
 *
 * Objeto de estilos en línea compatible con React (propiedades camelCase).
 * Paleta oscura con acentos en magenta (#ff7cf5) coherente con el resto
 * de la aplicación.
 */

export const styles = {
  // ── LAYOUT PRINCIPAL ──

  /** Contenedor raíz: ocupa toda la pantalla y centra el contenido vertical y horizontalmente. */
  container: {
    minHeight: '100vh',
    backgroundColor: '#0e0e14',   /* Fondo oscuro base de la app */
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    gap: '20px',
  },

  // ── TEXTOS ──

  /** Título principal de la app con efecto de brillo (glow) magenta. */
  title: {
    color: '#f3eff9',
    fontSize: '2rem',
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: '700',
    textShadow: '0 0 20px rgba(255, 124, 245, 0.6)',
    margin: 0,
  },

  /** Subtítulo de instrucción para el usuario. */
  subtitle: {
    color: '#acaab2',
    fontSize: '1rem',
    margin: 0,
  },

  // ── FORMULARIO ──

  /** Contenedor del formulario: apila input y botón en columna con ancho máximo. */
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    width: '100%',
    maxWidth: '320px',
  },

  /** Campo de texto para el nombre del usuario. */
  input: {
    padding: '14px 16px',
    borderRadius: '12px',
    border: '1px solid #48474e',
    backgroundColor: '#1f1f27',
    color: '#f3eff9',
    fontSize: '1rem',
    outline: 'none',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    transition: 'border-color 0.2s, box-shadow 0.2s',
  },

  /**
   * Botón de envío con gradiente magenta.
   * La opacidad se gestiona dinámicamente en el componente según
   * el estado de conexión y si el campo tiene texto.
   */
  button: {
    padding: '14px',
    borderRadius: '12px',
    border: 'none',
    background: 'linear-gradient(135deg, #ff7cf5, #ff51fa)',
    color: '#580058',             /* Color de texto oscuro para contraste sobre el gradiente */
    fontSize: '1rem',
    fontWeight: '700',
    fontFamily: "'Space Grotesk', sans-serif",
    cursor: 'pointer',
    boxShadow: '0 0 20px rgba(255, 124, 245, 0.3)',
  },

  // ── INDICADOR DE ESTADO ──

  /** Texto pequeño que muestra si el socket está conectado o no al backend. */
  status: {
    color: '#76747c',
    fontSize: '0.8rem',
    margin: 0,
  },

  /** Mensaje de error cuando el backend rechaza la conexión por falta de secreto. */
  authError: {
    color: '#ff6e84',
    fontSize: '0.9rem',
    fontWeight: 600,
    margin: '0 0 0.25rem',
    maxWidth: 320,
    textAlign: 'center',
    lineHeight: 1.4,
  },

  /** Versión de la app, anclada discretamente en la parte inferior de la pantalla. */
  version: {
    position: 'fixed',
    bottom: '0.75rem',
    right: '0.75rem',
    color: '#76747c',
    fontSize: '0.7rem',
    margin: 0,
  },
}
