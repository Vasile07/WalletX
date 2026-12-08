import React, { useState } from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiRequest, useAppState } from '@walletx/shared'
import { AppStateProvider } from './AppStateProvider'

function SignInButton() {
  const { login } = useAppState()
  return <button onClick={() => login({ email: 'jane@example.com', password: 'password123' })}>Sign in</button>
}

function RegisterButton() {
  const { register } = useAppState()
  const [registeredUser, setRegisteredUser] = useState(null)

  const handleRegister = async () => {
    const result = await register({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'password123',
    })
    setRegisteredUser(result)
  }

  return (
    <>
      <button onClick={handleRegister}>Register</button>
      {registeredUser ? <p>{registeredUser.id}</p> : null}
    </>
  )
}

describe('AppStateProvider', () => {
  afterEach(() => {
    localStorage.removeItem('walletx.auth.token')
    localStorage.removeItem('walletx.user')
    vi.unstubAllGlobals()
  })

  it('stores the login JWT and user profile in the shell session', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () => JSON.stringify({
          accessToken: 'issued-token',
          tokenType: 'Bearer',
          user: { id: 'user-1', name: 'Jane Doe', email: 'jane@example.com' },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () => '[]',
      })
    vi.stubGlobal('fetch', fetchMock)

    render(
      <AppStateProvider>
        <SignInButton />
      </AppStateProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    await waitFor(() => {
      expect(localStorage.getItem('walletx.auth.token')).toBe('issued-token')
      expect(localStorage.getItem('walletx.user')).toBe(
        JSON.stringify({ id: 'user-1', name: 'Jane Doe', email: 'jane@example.com' }),
      )
    })
    await apiRequest('/wallets')

    expect(fetchMock.mock.calls[1][1].headers.Authorization).toBe('Bearer issued-token')
  })

  it('preserves the registration profile without creating a tokenless session', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce({
      ok: true,
      status: 201,
      text: async () => JSON.stringify({
        id: 'user-2',
        name: 'Jane Doe',
        email: 'jane@example.com',
      }),
    })
    vi.stubGlobal('fetch', fetchMock)

    render(
      <AppStateProvider>
        <RegisterButton />
      </AppStateProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Register' }))

    expect(await screen.findByText('user-2')).toBeTruthy()
    expect(localStorage.getItem('walletx.auth.token')).toBeNull()
    expect(localStorage.getItem('walletx.user')).toBeNull()
  })
})
