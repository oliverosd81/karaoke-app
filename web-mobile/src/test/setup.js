// Setup global de Vitest: registra los matchers de jest-dom (toBeInTheDocument,
// toHaveStyle, etc.) y limpia el DOM renderizado tras cada test.
import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

afterEach(() => {
  cleanup()
})
