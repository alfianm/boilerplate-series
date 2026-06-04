import { mount } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import LoginForm from '@/components/forms/LoginForm.vue'
import Button from '@/components/ui/Button.vue'
import Input from '@/components/ui/Input.vue'
import Label from '@/components/ui/Label.vue'

// Mock useAuth
vi.mock('@/composables/useAuth', () => ({
  useAuth: () => ({
    loginAndRedirect: vi.fn(),
  }),
}))

// Mock Vue Router Link
vi.mock('vue-router', () => ({
  useRouter: vi.fn(),
  RouterLink: {
    template: '<a><slot /></a>',
  },
}))

describe('LoginForm Component', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should render input fields and a submit button correctly', () => {
    const wrapper = mount(LoginForm, {
      global: {
        components: {
          Button,
          Input,
          Label,
        },
      },
    })

    // Find input and button elements
    expect(wrapper.find('input[type="email"]').exists()).toBe(true)
    expect(wrapper.find('input[type="password"]').exists()).toBe(true)
    expect(wrapper.find('button[type="submit"]').exists()).toBe(true)
  })
})
