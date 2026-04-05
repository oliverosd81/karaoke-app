/**
 * StarRating.jsx — Componente de valoración con estrellas (1-5)
 *
 * Muestra una fila de 5 estrellas interactivas que el usuario puede pulsar
 * para emitir una puntuación. Soporta:
 *  - Estado de hover: ilumina las estrellas al pasar el cursor por encima
 *  - Estado de selección: mantiene iluminadas las estrellas tras hacer clic
 *  - Valor inicial: permite pre-seleccionar una puntuación (útil en la tab de Votar)
 *  - Modo deshabilitado: bloquea la interacción sin cambiar la apariencia visual
 *  - Etiqueta de texto: descripción textual de la puntuación seleccionada
 *
 * Lógica de color de estrellas:
 *  - Iluminada (dorado #FFD700): cuando star <= max(hovered, selected)
 *  - Apagada (gris #444):       cuando star > max(hovered, selected)
 *
 * El hover tiene prioridad visual sobre la selección durante la interacción
 * (se usa `hovered || selected` como valor de referencia).
 */

import { useState } from 'react'
import { styles } from './StarRating.styles'

/**
 * Componente de valoración interactiva con estrellas.
 *
 * @param {Object}   props
 * @param {Function} props.onVote        - Callback que recibe la puntuación (1-5) al hacer clic
 * @param {boolean}  [props.disabled]    - Si true, bloquea toda interacción (default: false)
 * @param {number}   [props.initialValue]- Puntuación pre-seleccionada al montar (default: 0 = sin selección)
 */
export default function StarRating({ onVote, disabled = false, initialValue = 0 }) {
  // ── ESTADO LOCAL ──

  /**
   * Número de estrellas actualmente seleccionadas (0 = ninguna).
   * Se inicializa con initialValue para permitir mostrar votos previos.
   */
  const [selected, setSelected] = useState(initialValue)

  /**
   * Número de estrellas sobre las que el cursor está posicionado (hover).
   * 0 cuando el cursor está fuera del componente.
   * Sirve para dar feedback visual inmediato al usuario antes de confirmar el voto.
   */
  const [hovered, setHovered] = useState(0)

  // ── HANDLERS ──

  /**
   * Gestiona el clic en una estrella.
   * Si el componente está deshabilitado no hace nada.
   * En caso contrario actualiza la selección y notifica al padre.
   *
   * @param {number} stars - Índice de la estrella pulsada (1-5)
   */
  const handleVote = (stars) => {
    if (disabled) return
    setSelected(stars)
    onVote(stars)
  }

  // ── RENDERIZADO ──
  return (
    <div style={styles.container}>
      {/* Renderizar las 5 estrellas iterando sobre el array [1, 2, 3, 4, 5] */}
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          style={{
            ...styles.star,
            /* Iluminar en dorado si esta estrella está dentro del rango hover o selección */
            color: star <= (hovered || selected) ? '#FFD700' : '#444',
            /* Escalar ligeramente las estrellas activas para dar volumen */
            transform: star <= (hovered || selected) ? 'scale(1.2)' : 'scale(1)',
            /* En modo deshabilitado no mostrar cursor de puntero */
            cursor: disabled ? 'default' : 'pointer',
          }}
          onClick={() => handleVote(star)}
          /* Hover solo funciona si el componente no está deshabilitado */
          onMouseEnter={() => !disabled && setHovered(star)}
          /* Al salir del hover se resetea a 0 para que la selección vuelva a ser la referencia */
          onMouseLeave={() => setHovered(0)}
          disabled={disabled}
        >
          ★  {/* Carácter estrella Unicode sólida */}
        </button>
      ))}

      {/* Etiqueta de texto descriptiva: solo visible cuando hay estrellas seleccionadas */}
      {selected > 0 && (
        <span style={styles.label}>
          {/* Mapa de puntuación a descripción textual */}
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
