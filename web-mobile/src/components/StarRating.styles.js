/**
 * StarRating.styles.js — Estilos del componente de valoración con estrellas
 *
 * Estilos en línea para el componente StarRating.
 * Las estrellas usan el carácter Unicode ★ dimensionado a 2.5rem.
 * El color activo/inactivo y la escala se aplican dinámicamente en el componente
 * según los estados hover y selected.
 */

export const styles = {
  // ── LAYOUT ──

  /**
   * Contenedor de las estrellas y la etiqueta.
   * flex + flexWrap permite que la etiqueta de texto baje a una segunda línea
   * sin que las estrellas se compriman.
   */
  container: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexWrap: 'wrap',       /* Permite que la etiqueta de texto salte de línea */
    justifyContent: 'center',
  },

  // ── ESTRELLA ──

  /**
   * Estilo base de cada botón de estrella.
   * El color (#FFD700 / #444) y el transform (scale) se aplican
   * dinámicamente en el componente según el estado hover/selected.
   * transition suaviza el cambio entre estados.
   */
  star: {
    fontSize: '2.5rem',
    background: 'none',
    border: 'none',
    padding: '4px',
    transition: 'transform 0.15s ease, filter 0.15s ease',
    lineHeight: 1,
    cursor: 'pointer',       /* Se sobreescribe a 'default' cuando disabled=true */
  },

  // ── ETIQUETA ──

  /**
   * Etiqueta de texto descriptiva bajo las estrellas.
   * width: 100% junto con flexWrap del contenedor la fuerza a ocupar
   * su propia línea centrada bajo las estrellas.
   * Color verde con glow para coherencia con otros indicadores positivos de la app.
   */
  label: {
    color: '#69fd5d',
    fontSize: '0.9rem',
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: 'bold',
    textShadow: '0 0 8px rgba(105, 253, 93, 0.5)',
    width: '100%',           /* Fuerza al elemento a ocupar toda la línea */
    textAlign: 'center',
    marginTop: '4px',
  },
}
