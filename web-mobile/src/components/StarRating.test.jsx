/**
 * Tests de StarRating — componente de valoración con estrellas (1-5).
 */
import { describe, test, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import StarRating from './StarRating'

const stars = () => screen.getAllByRole('button')

describe('StarRating', () => {
  test('renderiza 5 estrellas', () => {
    render(<StarRating onVote={() => {}} />)
    expect(stars()).toHaveLength(5)
    stars().forEach((b) => expect(b).toHaveTextContent('★'))
  })

  test('al pulsar una estrella llama onVote con su valor', () => {
    const onVote = vi.fn()
    render(<StarRating onVote={onVote} />)
    fireEvent.click(stars()[2]) // 3ª estrella
    expect(onVote).toHaveBeenCalledTimes(1)
    expect(onVote).toHaveBeenCalledWith(3)
  })

  test('muestra la etiqueta textual según la puntuación elegida', () => {
    render(<StarRating onVote={() => {}} />)
    fireEvent.click(stars()[4]) // 5 estrellas
    expect(screen.getByText('¡Increíble!')).toBeInTheDocument()
  })

  test('sin selección no muestra ninguna etiqueta', () => {
    render(<StarRating onVote={() => {}} />)
    expect(screen.queryByText(/Bien|Regular|Increíble|mejorar/)).not.toBeInTheDocument()
  })

  test('initialValue pre-selecciona la puntuación', () => {
    render(<StarRating onVote={() => {}} initialValue={4} />)
    expect(screen.getByText('Muy bien')).toBeInTheDocument()
  })

  test('marca en dorado las estrellas hasta la seleccionada y en gris el resto', () => {
    render(<StarRating onVote={() => {}} />)
    fireEvent.click(stars()[2]) // selecciona 3
    const all = stars()
    expect(all[0]).toHaveStyle({ color: 'rgb(255, 215, 0)' }) // #FFD700
    expect(all[2]).toHaveStyle({ color: 'rgb(255, 215, 0)' })
    expect(all[3]).toHaveStyle({ color: 'rgb(68, 68, 68)' }) // #444
  })

  test('deshabilitado: no llama onVote al pulsar', () => {
    const onVote = vi.fn()
    render(<StarRating onVote={onVote} disabled />)
    fireEvent.click(stars()[0])
    expect(onVote).not.toHaveBeenCalled()
    stars().forEach((b) => expect(b).toBeDisabled())
  })
})
