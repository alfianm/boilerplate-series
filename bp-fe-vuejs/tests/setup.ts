import { config } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeAll, beforeEach } from 'vitest'

// Set up active Pinia instance before each test
beforeEach(() => {
  const pinia = createPinia()
  setActivePinia(pinia)
})

// Configure Vue Test Utils globals if needed
beforeAll(() => {
  // Stub common components or route directives if necessary
  config.global.plugins = [createPinia()]
  
  // Mock window.matchMedia if needed
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(), // Deprecated
      removeListener: vi.fn(), // Deprecated
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })
})
