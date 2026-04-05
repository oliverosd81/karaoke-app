/**
 * BottomNav.jsx — Barra de navegación inferior de la app móvil
 *
 * Componente de navegación con cuatro tabs fijas en la parte inferior de la pantalla.
 * Cada tab tiene un emoji, una etiqueta de texto y opcionalmente un badge de notificación.
 *
 * Tabs disponibles:
 *  - 'session'  🎙️  Sesión    → Estado de la sesión actual
 *  - 'songs'    🔍  Canciones → Búsqueda y cola de canciones
 *  - 'vote'     ⭐  Votar     → Votación con estrellas (con badge cuando hay actividad)
 *  - 'react'    👏  Aplaudir  → Botón de aplausos en tiempo real
 *
 * La tab activa muestra:
 *  - Indicador de línea magenta en la parte superior del botón
 *  - Fondo sutil magenta translúcido
 *  - Icono escalado con glow magenta
 *  - Etiqueta en magenta y negrita
 *
 * Los estilos se definen como constantes de módulo (fuera del componente)
 * para evitar recrearlos en cada render.
 */

/**
 * Barra de navegación inferior con indicador de tab activa y badge de notificación.
 *
 * @param {Object}   props
 * @param {string}   props.activeTab        - ID de la tab actualmente activa
 * @param {Function} props.onTabChange      - Callback al cambiar de tab; recibe el ID de la nueva tab
 * @param {boolean}  props.hasVoteActivity  - true cuando hay alguien cantando y el usuario aún no ha votado
 * @param {boolean}  props.hasVotingWindow  - true cuando está abierta la ventana de votación post-canción
 */
export default function BottomNav({ activeTab, onTabChange, hasVoteActivity, hasVotingWindow }) {
  // ── DEFINICIÓN DE TABS ──
  /**
   * Array de configuración de cada tab.
   * El campo `badge` determina si se muestra el punto de notificación magenta.
   * Para la tab 'vote', se activa si hay actividad de voto pendiente O si hay
   * una ventana de votación abierta.
   */
  const tabs = [
    { id: 'session', emoji: '🎙️', label: 'Sesión' },
    { id: 'songs',   emoji: '🔍',  label: 'Canciones' },
    { id: 'vote',    emoji: '⭐',  label: 'Votar',    badge: hasVoteActivity || hasVotingWindow },
    { id: 'react',   emoji: '👏',  label: 'Aplaudir' },
  ]

  // ── RENDERIZADO ──
  return (
    <nav style={navStyle}>
      {tabs.map(tab => {
        /** true si esta tab es la actualmente seleccionada. */
        const isActive = activeTab === tab.id
        return (
          <button
            key={tab.id}
            /* Combinar estilo base con estilo activo mediante spread condicional */
            style={{ ...tabStyle, ...(isActive ? tabActiveStyle : {}) }}
            onClick={() => onTabChange(tab.id)}
          >
            {/* Indicador de línea en la parte superior: solo visible en la tab activa */}
            {isActive && <div style={indicatorStyle} />}

            {/* Contenedor del icono con posicionamiento relativo para el badge */}
            <div style={{ position: 'relative', display: 'inline-flex' }}>
              <span style={{ ...iconStyle, ...(isActive ? iconActiveStyle : {}) }}>
                {tab.emoji}
              </span>
              {/*
                Badge de notificación: punto magenta en la esquina superior derecha del icono.
                Solo se muestra si la tab tiene badge activo Y no está actualmente seleccionada
                (no tiene sentido notificar algo en la tab que ya estás viendo).
              */}
              {tab.badge && !isActive && <div style={badgeStyle} />}
            </div>

            {/* Etiqueta de texto debajo del icono */}
            <span style={{ ...labelStyle, ...(isActive ? labelActiveStyle : {}) }}>
              {tab.label}
            </span>
          </button>
        )
      })}
    </nav>
  )
}

// ── ESTILOS DE MÓDULO ──
// Definidos fuera del componente para no recrearlos en cada render.

/**
 * Contenedor <nav> de la barra inferior.
 * paddingBottom con env(safe-area-inset-bottom) respeta el área segura en
 * dispositivos con notch o barra home gesture (iPhone, Android moderno).
 */
const navStyle = {
  display: 'flex',
  borderTop: '1px solid #48474e',
  backgroundColor: 'rgba(13, 13, 20, 0.97)',
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',  /* Prefijo para Safari/iOS */
  flexShrink: 0,
  paddingBottom: 'env(safe-area-inset-bottom, 0px)',  /* Área segura en dispositivos con home gesture */
}

/** Estilo base de cada botón de tab. */
const tabStyle = {
  flex: 1,               /* Todas las tabs ocupan el mismo ancho */
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '10px 0 12px',
  gap: '4px',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  position: 'relative',  /* Necesario para posicionar el indicatorStyle absoluto */
  WebkitTapHighlightColor: 'transparent',  /* Eliminar destello azul en toque en móvil */
}

/** Modificador de estilo para la tab activa: fondo sutil magenta. */
const tabActiveStyle = {
  background: 'rgba(255, 124, 245, 0.05)',
}

/**
 * Indicador de línea magenta en la parte superior de la tab activa.
 * Se posiciona absolutamente en el borde superior del botón y se centra
 * horizontalmente con transform: translateX(-50%).
 */
const indicatorStyle = {
  position: 'absolute',
  top: 0,
  left: '50%',
  transform: 'translateX(-50%)',
  width: '36px',
  height: '3px',
  borderRadius: '0 0 4px 4px',  /* Bordes redondeados solo en la parte inferior */
  backgroundColor: '#ff7cf5',
  boxShadow: '0 0 12px rgba(255, 124, 245, 0.7)',
}

/** Estilo base del emoji de icono. */
const iconStyle = {
  fontSize: '1.35rem',
  lineHeight: 1,
  transition: 'transform 0.2s ease, filter 0.2s ease',
  display: 'block',
}

/**
 * Modificador del icono cuando la tab está activa.
 * Escala ligeramente y sube 1 px para dar sensación de "levantarse",
 * más un glow magenta via drop-shadow.
 */
const iconActiveStyle = {
  transform: 'scale(1.18) translateY(-1px)',
  filter: 'drop-shadow(0 0 6px rgba(255, 124, 245, 0.9))',
}

/** Estilo base de la etiqueta de texto debajo del icono. */
const labelStyle = {
  fontSize: '0.62rem',
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  fontWeight: '500',
  color: '#76747c',
  letterSpacing: '0.03em',
  transition: 'color 0.2s ease',
}

/** Modificador de etiqueta cuando la tab está activa: color magenta y negrita. */
const labelActiveStyle = {
  color: '#ff7cf5',
  fontWeight: '700',
}

/**
 * Badge de notificación: pequeño punto circular magenta.
 * Se posiciona en la esquina superior derecha del icono.
 * El borde del color del fondo (#0e0e14) crea el efecto de separación
 * entre el badge y el icono.
 */
const badgeStyle = {
  position: 'absolute',
  top: '-2px',
  right: '-4px',
  width: '8px',
  height: '8px',
  borderRadius: '50%',
  backgroundColor: '#ff7cf5',
  boxShadow: '0 0 6px rgba(255, 124, 245, 0.8)',
  border: '1.5px solid #0e0e14',  /* Crea separación visual entre el badge y el icono */
}
