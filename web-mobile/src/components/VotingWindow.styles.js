/**
 * VotingWindow.styles.js — Estilos del overlay modal de votación post-canción
 *
 * Estilos en línea para el componente VotingWindow.
 * El overlay cubre toda la pantalla con un fondo casi opaco (zIndex: 3000)
 * y centra una tarjeta modal con bordes redondeados.
 *
 * Elementos visuales principales:
 *  - Overlay semitransparente de fondo negro
 *  - Tarjeta central con borde magenta sutil y sombra difusa
 *  - Barra de progreso del temporizador (el color se aplica dinámicamente)
 *  - Estados diferenciados para: votando, ya votado, cantante actual
 */

export const styles = {
  // ── OVERLAY ──

  /**
   * Fondo de pantalla completa que bloquea la interacción con el contenido inferior.
   * zIndex: 3000 para quedar por encima del countdown (2000) y del resto de overlays.
   */
  overlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.92)',  /* Fondo casi opaco para enfocar la atención */
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3000,
    padding: '24px',
  },

  // ── TARJETA MODAL ──

  /**
   * Tarjeta contenedora del contenido de votación.
   * maxWidth: 340px limita el ancho en pantallas grandes para mantener
   * proporciones razonables en tablets.
   */
  card: {
    backgroundColor: '#1f1f27',
    borderRadius: '20px',
    padding: '32px 24px',
    width: '100%',
    maxWidth: '340px',
    border: '1px solid rgba(255, 124, 245, 0.25)',
    boxShadow: '0 0 40px rgba(255, 124, 245, 0.1)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
  },

  // ── TEMPORIZADOR ──

  /**
   * Pista de fondo de la barra de progreso.
   * La barra interior (timerBar) se encoge de derecha a izquierda
   * durante los 10 segundos de ventana de votación.
   */
  timer: {
    width: '100%',
    height: '6px',
    backgroundColor: '#25252e',  /* Gris muy oscuro para el riel vacío */
    borderRadius: '3px',
    overflow: 'hidden',          /* Asegura que timerBar no sobresalga */
  },

  /**
   * Barra de progreso interior del temporizador.
   * El `width` y `backgroundColor` se calculan dinámicamente en el componente:
   *  - width: porcentaje proporcional al tiempo restante
   *  - color: verde (>5s) → naranja (3-5s) → rojo (<3s)
   * La transición CSS suaviza el movimiento de la barra cada segundo.
   */
  timerBar: {
    height: '100%',
    borderRadius: '3px',
    transition: 'width 1s linear, background-color 0.3s ease',
  },

  /** Contador numérico de segundos restantes, alineado a la derecha de la tarjeta. */
  timeText: {
    color: '#76747c',
    fontSize: '0.8rem',
    margin: 0,
    alignSelf: 'flex-end',  /* Alinear a la derecha dentro del flex column */
  },

  // ── CONTENIDO DE VOTACIÓN ──

  /** Pregunta principal de votación: "¿Qué te ha parecido?" */
  title: {
    color: '#f3eff9',
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: '1.3rem',
    fontWeight: '700',
    margin: 0,
    textAlign: 'center',
  },

  /** Nombre del cantante que se está valorando con glow magenta. */
  singer: {
    color: '#ff7cf5',
    fontSize: '1.1rem',
    margin: 0,
    fontWeight: 'bold',
    textShadow: '0 0 10px rgba(255, 124, 245, 0.6)',
  },

  // ── ESTADO: EL USUARIO ES EL CANTANTE ──

  /**
   * Contenedor del mensaje especial que ve el cantante actual.
   * En lugar de las estrellas se muestra un mensaje de apoyo.
   */
  singerMessage: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
    padding: '16px 0',
  },

  /** Icono de micrófono grande para el mensaje del cantante. */
  singerIcon: { fontSize: '3rem' },

  /** Texto principal del mensaje del cantante con glow magenta sutil. */
  singerText: {
    color: '#f3eff9',
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: '1.3rem',
    fontWeight: 'bold',
    margin: 0,
    textShadow: '0 0 15px rgba(255, 124, 245, 0.5)',
  },

  /** Subtexto informativo para el cantante. */
  singerSub: {
    color: '#acaab2',
    fontSize: '0.9rem',
    margin: 0,
    textAlign: 'center',
  },

  // ── ESTADO: VOTO YA REGISTRADO ──

  /** Contenedor de la confirmación de voto emitido. */
  votedMessage: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
  },

  /** Icono de check grande para la confirmación de voto. */
  votedIcon: { fontSize: '2.5rem' },

  /** Texto de confirmación en cyan con glow. */
  votedText: {
    color: '#00fbfb',
    fontSize: '1.1rem',
    fontWeight: 'bold',
    margin: 0,
    textShadow: '0 0 10px rgba(0, 251, 251, 0.6)',
  },
}
