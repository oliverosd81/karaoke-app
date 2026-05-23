/**
 * SearchScreen.styles.js — Estilos de la pantalla principal (SearchScreen)
 *
 * Objeto de estilos en línea compatible con React (propiedades camelCase).
 * Organizado por secciones que corresponden a cada tab y a los overlays
 * globales de la pantalla.
 *
 * Paleta:
 *  - Fondo base:       #0e0e14
 *  - Superficie card:  #1f1f27
 *  - Texto principal:  #f3eff9
 *  - Texto secundario: #acaab2
 *  - Texto muted:      #76747c
 *  - Acento magenta:   #ff7cf5 / #ff51fa
 *  - Acento cyan:      #00fbfb
 *  - Acento verde:     #69fd5d
 *  - Borde sutil:      #48474e
 */

export const styles = {
  // ── LAYOUT PRINCIPAL ──

  /**
   * Contenedor raíz que ocupa toda la altura del viewport dinámico (100dvh).
   * Usa flex columna para que el contenido de tabs y la BottomNav
   * se distribuyan correctamente sin overflow.
   */
  container: {
    height: '100dvh',           /* dvh: altura dinámica, excluye la barra del navegador móvil */
    backgroundColor: '#0e0e14',
    display: 'flex',
    flexDirection: 'column',
    boxSizing: 'border-box',
    overflow: 'hidden',
  },

  /**
   * Área de contenido entre el overlay superior y la BottomNav inferior.
   * flex: 1 hace que ocupe todo el espacio disponible.
   */
  content: {
    flex: 1,
    overflow: 'hidden',
    position: 'relative',
  },

  /**
   * Contenedor interior de cada tab con scroll vertical.
   * Usado por las tabs Sesión y Canciones que pueden tener contenido largo.
   */
  tabContent: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    padding: '16px',
    gap: '12px',
    boxSizing: 'border-box',
    overflowY: 'auto',
  },

  // ── OVERLAYS GLOBALES ──

  /**
   * Overlay de countdown personal (3, 2, 1).
   * Cubre toda la pantalla con fondo casi opaco encima de todo el contenido.
   * zIndex 2000 para quedar por encima del VotingWindow (3000 lo supera).
   */
  countdownOverlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.90)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2000,
  },

  /** Número grande del countdown con efecto de brillo magenta. */
  countdownNumber: {
    fontSize: '12rem',
    fontWeight: 'bold',
    fontFamily: "'Space Grotesk', sans-serif",
    color: '#ff7cf5',
    textShadow: '0 0 40px rgba(255, 124, 245, 0.8), 0 0 80px rgba(255, 124, 245, 0.4)',
  },

  /**
   * Banner superior "¡Prepárate, eres el siguiente!".
   * Se fija en la parte superior con efecto glassmorphism (backdrop blur).
   * Color cyan para distinguirlo del acento magenta principal.
   */
  nextBanner: {
    position: 'fixed',
    top: 0, left: 0, right: 0,
    background: 'linear-gradient(135deg, rgba(0,251,251,0.12), rgba(0,251,251,0.06))',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',  /* Prefijo para Safari/iOS */
    borderBottom: '1px solid rgba(0, 251, 251, 0.4)',
    padding: '14px 16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 1000,
    boxShadow: '0 4px 24px rgba(0, 251, 251, 0.15)',
  },

  /** Contenedor del icono y el texto del banner "A continuación". */
  nextBannerContent: { display: 'flex', alignItems: 'center', gap: '12px' },

  /** Icono de micrófono del banner. */
  nextBannerIcon: { fontSize: '1.8rem' },

  /** Título del banner con glow cyan. */
  nextBannerTitle: {
    color: '#00fbfb',
    fontWeight: 'bold',
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: '0.95rem',
    textShadow: '0 0 10px rgba(0, 251, 251, 0.6)',
    margin: 0,
  },

  /** Nombre de la pista y artista en el banner "A continuación". */
  nextBannerTrack: { color: '#f3eff9', fontSize: '0.82rem', margin: '3px 0 0 0' },

  /** Botón de cierre (✕) del banner "A continuación". */
  nextBannerClose: {
    background: 'none', border: 'none', color: '#acaab2',
    fontSize: '1.1rem', cursor: 'pointer', padding: '4px 8px',
  },

  /**
   * Banner de error de límite de cola.
   * Fijo en la parte superior, color rojo intenso para captar la atención.
   */
  errorBanner: {
    position: 'fixed',
    top: 0, left: 0, right: 0,
    backgroundColor: '#a70138',
    borderBottom: '1px solid rgba(255, 110, 132, 0.5)',
    padding: '14px 16px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    zIndex: 1000,
    boxShadow: '0 4px 20px rgba(255, 110, 132, 0.3)',
  },

  /** Icono de advertencia del banner de error. */
  errorIcon: { fontSize: '1.4rem' },

  /** Texto del mensaje de error de cola. */
  errorText: { color: '#f3eff9', fontSize: '0.9rem', margin: 0, fontWeight: 'bold' },

  // ── TAB SESIÓN ──

  /** Saludo personalizado con el nombre del usuario. */
  sessionName: {
    color: '#f3eff9',
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: '1.2rem',
    fontWeight: '600',
    margin: 0,
  },

  /** Tarjeta que muestra al cantante actual con borde magenta sutil. */
  nowPlayingCard: {
    backgroundColor: '#1f1f27',
    borderRadius: '16px',
    padding: '20px',
    border: '1px solid rgba(255, 124, 245, 0.25)',
    boxShadow: '0 0 24px rgba(255, 124, 245, 0.08)',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },

  /** Etiqueta "CANTANDO AHORA" en mayúsculas con letter-spacing. */
  nowPlayingLabel: {
    color: '#76747c',
    fontSize: '0.65rem',
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: '700',
    letterSpacing: '0.1em',
    margin: 0,
  },

  /** Nombre del cantante actual destacado con glow magenta. */
  nowPlayingSinger: {
    color: '#ff7cf5',
    fontSize: '1.4rem',
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: '700',
    textShadow: '0 0 15px rgba(255, 124, 245, 0.5)',
    margin: 0,
  },

  /** Badge verde que aparece cuando el cantante actual es el propio usuario. */
  singingBadge: {
    color: '#69fd5d',
    fontSize: '0.9rem',
    fontWeight: 'bold',
    textShadow: '0 0 8px rgba(105, 253, 93, 0.5)',
    margin: '4px 0 0 0',
  },

  /** Tarjeta de estado vacío cuando no hay canción en curso. */
  noSongCard: {
    backgroundColor: '#1f1f27',
    borderRadius: '16px',
    padding: '24px',
    border: '1px solid #48474e',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
  },

  /** Icono decorativo del estado vacío. */
  noSongIcon: { fontSize: '2rem' },

  /** Texto del estado vacío. */
  noSongText: { color: '#76747c', fontSize: '0.95rem', margin: 0 },

  /**
   * Banner que muestra el resultado de la última canción.
   * Borde dorado para evocar un trofeo/premio.
   */
  resultBanner: {
    backgroundColor: '#1f1f27',
    borderRadius: '12px',
    padding: '16px',
    border: '1px solid rgba(255, 215, 0, 0.25)',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },

  /** Nombre del cantante en el banner de resultado (color dorado). */
  resultTitle: {
    color: '#FFD700',
    fontSize: '1rem',
    fontWeight: 'bold',
    fontFamily: "'Space Grotesk', sans-serif",
    margin: 0,
  },

  /** Nombre de la pista en el banner de resultado. */
  resultTrack: { color: '#acaab2', fontSize: '0.85rem', margin: 0 },

  /** Fila de estadísticas (estrellas, aplausos, votos totales). */
  resultStats: { display: 'flex', gap: '16px', marginTop: '8px', flexWrap: 'wrap' },

  /** Cada stat individual con número y emoji. */
  resultStat: { color: '#f3eff9', fontSize: '0.9rem', fontWeight: 'bold' },

  /**
   * Tarjeta "A continuación" en la tab de Sesión.
   * Complementa el banner flotante cuando el usuario está en esta tab.
   */
  nextUpCard: {
    backgroundColor: 'rgba(0, 251, 251, 0.06)',
    borderRadius: '12px',
    padding: '16px',
    border: '1px solid rgba(0, 251, 251, 0.2)',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },

  /** Etiqueta "A CONTINUACIÓN" en cyan. */
  nextUpLabel: {
    color: '#00fbfb',
    fontSize: '0.62rem',
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: '700',
    letterSpacing: '0.1em',
    margin: 0,
  },

  /** Nombre de la pista próxima. */
  nextUpTrack: {
    color: '#f3eff9',
    fontSize: '1rem',
    fontWeight: 'bold',
    margin: 0,
  },

  /** Artista de la pista próxima. */
  nextUpArtist: { color: '#acaab2', fontSize: '0.85rem', margin: 0 },

  // ── TAB SESIÓN: LISTA DE COLA ──

  /** Sección que agrupa el header y la lista de canciones en cola. */
  queueSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginTop: '4px',
  },

  /** Encabezado "EN COLA · N" en mayúsculas con letter-spacing. */
  queueHeader: {
    color: '#76747c',
    fontSize: '0.65rem',
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: '700',
    letterSpacing: '0.1em',
    margin: '4px 4px 0 4px',
  },

  /** Estado vacío cuando no hay canciones en cola. */
  queueEmpty: {
    backgroundColor: '#1f1f27',
    borderRadius: '12px',
    padding: '20px',
    border: '1px dashed #48474e',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
  },
  queueEmptyIcon: { fontSize: '1.6rem' },
  queueEmptyText: { color: '#acaab2', fontSize: '0.95rem', margin: 0, fontWeight: '600' },
  queueEmptySub: { color: '#76747c', fontSize: '0.8rem', margin: 0, textAlign: 'center' },

  /** Lista vertical de items de la cola. */
  queueList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },

  /** Tarjeta individual de una canción en la cola. */
  queueItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    backgroundColor: '#1f1f27',
    borderRadius: '12px',
    padding: '10px 12px',
    border: '1px solid #48474e',
  },

  /** Variante destacada cuando la canción es del usuario actual. */
  queueItemMine: {
    border: '1px solid rgba(255, 124, 245, 0.45)',
    boxShadow: '0 0 14px rgba(255, 124, 245, 0.12)',
  },

  /** Número de posición en la cola (1, 2, 3…). */
  queuePosition: {
    color: '#00fbfb',
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: '700',
    fontSize: '1.1rem',
    minWidth: '20px',
    textAlign: 'center',
    textShadow: '0 0 8px rgba(0, 251, 251, 0.4)',
  },

  /** Portada del álbum en el item de cola. */
  queueAlbumArt: {
    width: '44px',
    height: '44px',
    borderRadius: '6px',
    objectFit: 'cover',
    flexShrink: 0,
  },

  /** Contenedor del texto (nombre, artista, dueño). minWidth: 0 permite ellipsis. */
  queueTrackInfo: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '2px' },

  /** Nombre de la pista en la cola, truncado si es muy largo. */
  queueTrackName: {
    color: '#f3eff9',
    fontSize: '0.9rem',
    fontWeight: '600',
    margin: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },

  /** Artista de la pista en la cola, truncado. */
  queueTrackArtist: {
    color: '#acaab2',
    fontSize: '0.78rem',
    margin: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },

  /** Línea con el nombre del usuario al que pertenece la canción. */
  queueOwner: {
    color: '#ff7cf5',
    fontSize: '0.78rem',
    margin: '2px 0 0 0',
    fontWeight: '600',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },

  // ── TAB CANCIONES ──

  /** Formulario de búsqueda: input y botón en fila. */
  form: { display: 'flex', gap: '8px', flexShrink: 0 },

  /** Campo de texto de búsqueda: ocupa todo el espacio disponible (flex: 1). */
  input: {
    flex: 1,
    padding: '12px 16px',
    borderRadius: '12px',
    border: '1px solid #48474e',
    backgroundColor: '#1f1f27',
    color: '#f3eff9',
    fontSize: '1rem',
    outline: 'none',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },

  /** Botón de búsqueda con gradiente magenta. */
  button: {
    padding: '12px 20px',
    borderRadius: '12px',
    border: 'none',
    background: 'linear-gradient(135deg, #ff7cf5, #ff51fa)',
    color: '#580058',
    fontSize: '1rem',
    fontWeight: 'bold',
    fontFamily: "'Space Grotesk', sans-serif",
    cursor: 'pointer',
    flexShrink: 0,
    boxShadow: '0 0 15px rgba(255, 124, 245, 0.3)',
  },

  /**
   * Contenedor de la lista de resultados.
   * overflowY: auto permite scroll independiente de los resultados
   * sin mover el formulario de búsqueda.
   */
  results: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    overflowY: 'auto',
    paddingBottom: '8px',
  },

  /** Tarjeta de cada pista en los resultados. */
  trackCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    backgroundColor: '#1f1f27',
    borderRadius: '12px',
    padding: '12px',
    border: '1px solid #48474e',
    flexShrink: 0,  /* Evitar que las tarjetas se compriman en el flex container */
  },

  /** Imagen de portada del álbum (48×48 px, bordes redondeados). */
  albumArt: {
    width: '48px', height: '48px',
    borderRadius: '6px', objectFit: 'cover', flexShrink: 0,
  },

  /** Contenedor del nombre y artista; minWidth: 0 permite el truncado con ellipsis. */
  trackInfo: { flex: 1, minWidth: 0 },

  /** Nombre de la pista con truncado si es muy largo. */
  trackName: {
    color: '#f3eff9', fontSize: '0.95rem', margin: '0 0 2px 0',
    fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },

  /** Nombre del artista con truncado si es muy largo. */
  trackArtist: {
    color: '#acaab2', fontSize: '0.8rem', margin: 0,
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },

  /**
   * Botón circular de añadir pista a la cola.
   * El color de fondo y el icono se gestionan dinámicamente en el componente.
   */
  addButton: {
    width: '36px', height: '36px', borderRadius: '50%',
    border: 'none', fontSize: '1.2rem', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, boxShadow: '0 0 10px rgba(255, 124, 245, 0.3)',
    transition: 'all 0.2s ease',
  },

  // ── TAB VOTAR ──

  /**
   * Contenedor centrado de la tab de votación.
   * Se usa en lugar de tabContent porque no necesita scroll.
   */
  voteTabContent: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '32px 24px',
    gap: '16px',
    textAlign: 'center',
    boxSizing: 'border-box',
  },

  /** Icono grande decorativo de la tab de votación. */
  voteIcon: { fontSize: '3.5rem', lineHeight: 1 },

  /** Etiqueta "VOTANDO A" en mayúsculas pequeñas. */
  voteLabel: {
    color: '#76747c',
    fontSize: '0.65rem',
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: '700',
    letterSpacing: '0.12em',
    margin: 0,
  },

  /** Nombre del cantante al que se está votando con glow magenta. */
  voteSinger: {
    color: '#ff7cf5',
    fontSize: '1.6rem',
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: '700',
    textShadow: '0 0 20px rgba(255, 124, 245, 0.6)',
    margin: 0,
  },

  /** Wrapper con margen superior para separar las estrellas del nombre del cantante. */
  starsWrapper: { marginTop: '8px' },

  /** Texto de confirmación en verde cuando el voto ya ha sido emitido. */
  myVoteConfirm: {
    color: '#69fd5d',
    fontSize: '0.9rem',
    fontWeight: 'bold',
    textShadow: '0 0 8px rgba(105, 253, 93, 0.5)',
    margin: 0,
  },

  /** Texto principal que ve el cantante cuando es él quien está actuando. */
  singerSelfText: {
    color: '#f3eff9',
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: '1.4rem',
    fontWeight: '700',
    textShadow: '0 0 20px rgba(255, 124, 245, 0.5)',
    margin: 0,
  },

  /** Subtexto de apoyo para el cantante actual. */
  singerSelfSub: { color: '#acaab2', fontSize: '0.9rem', margin: 0 },

  /** Texto de estado vacío cuando no hay canción en curso. */
  noVoteText: {
    color: '#acaab2',
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: '1.1rem',
    fontWeight: '600',
    margin: 0,
  },

  /** Explicación de cuándo se habilitará el voto. */
  noVoteSub: { color: '#76747c', fontSize: '0.85rem', margin: 0, maxWidth: '240px' },

  // ── TAB APLAUDIR ──

  /**
   * Contenedor centrado de la tab de aplausos.
   * Similar a voteTabContent pero sin padding lateral para que
   * el botón circular tenga más protagonismo.
   */
  reactTabContent: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '24px',
    boxSizing: 'border-box',
  },

  /** Etiqueta "APLAUDIR" en mayúsculas pequeñas sobre el botón. */
  reactTitle: {
    color: '#76747c',
    fontSize: '0.65rem',
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: '700',
    letterSpacing: '0.12em',
    margin: 0,
  },

  /**
   * Botón circular grande de aplausos (180×180 px).
   * El transform y boxShadow se gestionan dinámicamente en el componente
   * para el efecto de pulsación.
   * WebkitTapHighlightColor: transparent elimina el destello azul en iOS/Android.
   */
  applauseBig: {
    width: '180px',
    height: '180px',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(255,124,245,0.12) 0%, rgba(255,124,245,0.04) 70%)',
    border: '2px solid rgba(255, 124, 245, 0.35)',
    fontSize: '5rem',
    cursor: 'pointer',
    transition: 'transform 0.12s ease, box-shadow 0.12s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    WebkitTapHighlightColor: 'transparent',  /* Eliminar destello en toque en iOS/Android */
    userSelect: 'none',                       /* Evitar selección accidental del emoji */
  },

  /** Texto de ayuda debajo del botón de aplausos. */
  reactHint: { color: '#76747c', fontSize: '0.85rem', margin: 0 },
}
