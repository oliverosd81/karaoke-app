/**
 * Tests de VotingWindow — overlay de votación post-canción.
 */
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import VotingWindow from './VotingWindow'

const win = (singerName) => ({ singerName, duration: 10000, openedAt: Date.now() })

describe('VotingWindow', () => {
  test('no renderiza nada si votingWindow es null', () => {
    const { container } = render(
      <VotingWindow votingWindow={null} userName="Ana" onVote={() => {}} />
    )
    expect(container).toBeEmptyDOMElement()
  })

  test('un votante (no cantante) ve el formulario y el nombre del cantante', () => {
    render(<VotingWindow votingWindow={win('Ana')} userName="Beto" onVote={() => {}} />)
    expect(screen.getByText('¿Qué te ha parecido?')).toBeInTheDocument()
    expect(screen.getByText('🎤 Ana')).toBeInTheDocument()
    expect(screen.getAllByRole('button')).toHaveLength(5) // estrellas de StarRating
  })

  test('el cantante ve "¡Eso fue tuyo!" en lugar de las estrellas', () => {
    render(<VotingWindow votingWindow={win('Ana')} userName="Ana" onVote={() => {}} />)
    expect(screen.getByText('¡Eso fue tuyo!')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  test('al votar propaga las estrellas y muestra confirmación', () => {
    const onVote = vi.fn()
    render(<VotingWindow votingWindow={win('Ana')} userName="Beto" onVote={onVote} />)
    fireEvent.click(screen.getAllByRole('button')[3]) // 4 estrellas
    expect(onVote).toHaveBeenCalledWith(4)
    expect(screen.getByText('¡Voto registrado!')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument() // estrellas reemplazadas
  })

  describe('temporizador', () => {
    beforeEach(() => vi.useFakeTimers())
    afterEach(() => vi.useRealTimers())

    test('empieza en 10s y cuenta hacia atrás cada segundo', () => {
      render(<VotingWindow votingWindow={win('Ana')} userName="Beto" onVote={() => {}} />)
      expect(screen.getByText('10s')).toBeInTheDocument()
      act(() => { vi.advanceTimersByTime(1000) })
      expect(screen.getByText('9s')).toBeInTheDocument()
      act(() => { vi.advanceTimersByTime(2000) })
      expect(screen.getByText('7s')).toBeInTheDocument()
    })

    test('no baja de 0s aunque pase más tiempo del total', () => {
      render(<VotingWindow votingWindow={win('Ana')} userName="Beto" onVote={() => {}} />)
      act(() => { vi.advanceTimersByTime(15000) })
      expect(screen.getByText('0s')).toBeInTheDocument()
    })
  })

  test('cambiar de cantante (key) reinicia el temporizador y el estado votado', () => {
    const { rerender } = render(
      <VotingWindow votingWindow={win('Ana')} userName="Beto" onVote={() => {}} />
    )
    fireEvent.click(screen.getAllByRole('button')[2])
    expect(screen.getByText('¡Voto registrado!')).toBeInTheDocument()

    // Nueva canción → nuevo singerName → remount: vuelven las estrellas y el timer a 10s
    rerender(<VotingWindow votingWindow={win('Carlos')} userName="Beto" onVote={() => {}} />)
    expect(screen.queryByText('¡Voto registrado!')).not.toBeInTheDocument()
    expect(screen.getByText('🎤 Carlos')).toBeInTheDocument()
    expect(screen.getByText('10s')).toBeInTheDocument()
    expect(screen.getAllByRole('button')).toHaveLength(5)
  })
})
