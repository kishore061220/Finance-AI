/**
 * Assistant page - request lifecycle and honest fallback behaviour.
 *
 * Pins down:
 * - a typed question is sent and the remote answer is shown;
 * - a loading indicator appears and duplicate submissions are blocked;
 * - a retryable fallback is clearly labelled and can be retried;
 * - a hard request error surfaces to the user.
 */

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError } from 'axios'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import App from '@/App'
import { SessionProvider } from '@/auth/SessionContext'
import { api } from '@/lib/api'
import type { UserResponse } from '@/types'
import { fb } from './firebaseMock'

vi.mock('firebase/auth', async () => (await import('./firebaseMock')).authModule())
vi.mock('@/lib/firebase', async () => (await import('./firebaseMock')).firebaseLibModule())

const TEST_USER: UserResponse = {
  id: 1,
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  role: 'USER',
  is_active: true,
  email_verified: true,
  phone_number: null,
  created_at: '2026-01-01T00:00:00',
  last_login_at: null,
}

const FIREBASE_CONFIG = {
  provider: 'firebase',
  firebase_enabled: true,
  registration_enabled: true,
  project_id: 'finance-ai-test',
  app_env: 'development',
}

const ASSISTANT_CONFIG = {
  provider: 'gemini',
  model: 'gemini-3.8-flash',
  remote_configured: true,
  status: 'configured',
  message: 'Remote model configured.',
  suggestions: ['How much did I spend this period?', 'Which category is my biggest expense?'],
}

type AssistantReply = {
  reply: string
  provider: string
  model: string | null
  context_used: string[]
  suggestions: string[]
  fallback: boolean
  retryable?: boolean
  error?: string | null
  retry_after_seconds?: number | null
}

type Handler = unknown | ((config: { data?: string }) => unknown | Promise<unknown>)

function installApi(table: Record<string, Handler>) {
  const calls: Array<{ url: string; method?: string; data?: AssistantReply }> = []
  const base: Record<string, Handler> = {
    '/api/auth/config': FIREBASE_CONFIG,
    '/api/auth/me': TEST_USER,
    ...table,
  }

  api.defaults.adapter = (async (config) => {
    const url = String(config.url)
    calls.push({
      url,
      method: config.method,
      data: typeof config.data === 'string' ? JSON.parse(config.data) : config.data,
    })
    const entry = base[url]
    const value = typeof entry === 'function' ? await (entry as Handler)(config as never) : entry
    return { data: value, status: 200, statusText: '', headers: {}, config }
  }) as never

  return calls
}

function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((r) => {
    resolve = r
  })
  return { promise, resolve }
}

function signInFirebase() {
  fb.setConfigured(true)
  fb.setProjectId('finance-ai-test')
  fb.setUser({ uid: 'uid-9', email: TEST_USER.email, displayName: TEST_USER.name })
}

function renderAssistant() {
  return render(
    <MemoryRouter initialEntries={['/assistant']}>
      <SessionProvider>
        <Routes>
          <Route path="*" element={<App />} />
        </Routes>
      </SessionProvider>
    </MemoryRouter>,
  )
}

async function openAssistant() {
  await screen.findByRole('heading', { name: /assistant/i })
}

beforeEach(() => {
  signInFirebase()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('AssistantPage', () => {
  it('sends a typed question and shows the remote answer', async () => {
    const calls = installApi({
      '/api/assistant/config': ASSISTANT_CONFIG,
      '/api/assistant': {
        reply: 'You spent \u20b91,23,456.78.',
        provider: 'gemini',
        model: 'gemini-3.8-flash',
        context_used: [],
        suggestions: [],
        fallback: false,
        retryable: false,
      } satisfies AssistantReply,
    })
    renderAssistant()
    await openAssistant()

    await userEvent.type(screen.getByLabelText(/your question/i), 'How much did I spend?')
    await userEvent.click(screen.getByRole('button', { name: /send/i }))

    expect(await screen.findByText('You spent \u20b91,23,456.78.')).toBeInTheDocument()
    const ask = calls.find((c) => c.url === '/api/assistant')
    expect(ask?.data?.message).toBe('How much did I spend?')
  })

  it('shows a loading indicator and blocks duplicate submissions', async () => {
    const gate = deferred<AssistantReply>()
    let asks = 0
    installApi({
      '/api/assistant/config': ASSISTANT_CONFIG,
      '/api/assistant': () => {
        asks += 1
        return gate.promise
      },
    })
    renderAssistant()
    await openAssistant()

    await userEvent.type(screen.getByLabelText(/your question/i), 'Hello')
    const send = screen.getByRole('button', { name: /send/i })
    await userEvent.click(send)

    expect(await screen.findByText(/thinking/i)).toBeInTheDocument()
    expect(send).toBeDisabled()
    // A second click while pending must not fire another request.
    await userEvent.click(send)
    expect(asks).toBe(1)

    gate.resolve({
      reply: 'ok',
      provider: 'gemini',
      model: null,
      context_used: [],
      suggestions: [],
      fallback: false,
      retryable: false,
    })
    expect(await screen.findByText('ok')).toBeInTheDocument()
  })

  it('labels a retryable fallback and lets the user retry it', async () => {
    let asks = 0
    installApi({
      '/api/assistant/config': ASSISTANT_CONFIG,
      '/api/assistant': () => {
        asks += 1
        if (asks === 1) {
          return {
            reply: 'Built-in answer',
            provider: 'builtin',
            model: null,
            context_used: [],
            suggestions: [],
            fallback: true,
            retryable: true,
          } satisfies AssistantReply
        }
        return {
          reply: 'Real remote answer',
          provider: 'gemini',
          model: 'gemini-3.8-flash',
          context_used: [],
          suggestions: [],
          fallback: false,
          retryable: false,
        } satisfies AssistantReply
      },
    })
    renderAssistant()
    await openAssistant()

    await userEvent.type(screen.getByLabelText(/your question/i), 'Explain how EMIs work')
    await userEvent.click(screen.getByRole('button', { name: /send/i }))

    expect(await screen.findByText('Built-in answer')).toBeInTheDocument()
    expect(screen.getByText(/could not answer, so this is a built-in reply/i)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /retry/i }))
    expect(await screen.findByText('Real remote answer')).toBeInTheDocument()
    expect(asks).toBe(2)
  })

  const RETRY_CASES: Array<{ code: string; retryable: boolean }> = [
    { code: 'provider_unavailable', retryable: true },
    { code: 'timeout', retryable: true },
    { code: 'rate_limited', retryable: true },
    { code: 'quota_exhausted', retryable: false },
    { code: 'auth_error', retryable: false },
    { code: 'model_not_found', retryable: false },
    { code: 'bad_response', retryable: false },
  ]

  it.each(RETRY_CASES)(
    'shows the Retry button only for the retryable code $code',
    async ({ code, retryable }) => {
      installApi({
        '/api/assistant/config': ASSISTANT_CONFIG,
        '/api/assistant': {
          reply: `fallback reply for ${code}`,
          provider: 'builtin',
          model: null,
          context_used: [],
          suggestions: [],
          fallback: true,
          retryable,
          error: code,
          retry_after_seconds: null,
        } satisfies AssistantReply,
      })
      renderAssistant()
      await openAssistant()

      await userEvent.type(screen.getByLabelText(/your question/i), 'hi')
      await userEvent.click(screen.getByRole('button', { name: /send/i }))

      expect(await screen.findByText(`fallback reply for ${code}`)).toBeInTheDocument()
      const retry = screen.queryByRole('button', { name: /^retry$/i })
      if (retryable) {
        expect(retry).toBeInTheDocument()
      } else {
        expect(retry).not.toBeInTheDocument()
      }
    },
  )

  it('shows the quota reset time without inviting an immediate retry', async () => {
    installApi({
      '/api/assistant/config': ASSISTANT_CONFIG,
      '/api/assistant': {
        reply:
          'The Gemini daily quota is used up, so remote answers are paused for now. ' +
          'They should be available again around 15 Oct 2026, 09:00 UTC.',
        provider: 'builtin',
        model: null,
        context_used: [],
        suggestions: [],
        fallback: true,
        retryable: false,
        error: 'quota_exhausted',
        retry_after_seconds: 50400,
      } satisfies AssistantReply,
    })
    renderAssistant()
    await openAssistant()

    await userEvent.type(screen.getByLabelText(/your question/i), 'hi')
    await userEvent.click(screen.getByRole('button', { name: /send/i }))

    expect(await screen.findByText(/quota is used up/i)).toBeInTheDocument()
    expect(screen.getByText(/available again around/i)).toBeInTheDocument()
    expect(screen.queryByText(/try again in a moment/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^retry$/i })).not.toBeInTheDocument()
  })

  it('clears the conversation', async () => {
    installApi({
      '/api/assistant/config': ASSISTANT_CONFIG,
      '/api/assistant': {
        reply: 'A natural answer',
        provider: 'gemini',
        model: 'gemini-3.8-flash',
        context_used: [],
        suggestions: [],
        fallback: false,
        retryable: false,
      } satisfies AssistantReply,
    })
    renderAssistant()
    await openAssistant()

    await userEvent.type(screen.getByLabelText(/your question/i), 'Hello')
    await userEvent.click(screen.getByRole('button', { name: /send/i }))
    expect(await screen.findByText('A natural answer')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /clear conversation/i }))

    expect(screen.queryByText('A natural answer')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /clear conversation/i })).not.toBeInTheDocument()
  })

  it('surfaces a hard request error and lets the user retry it', async () => {
    let asks = 0
    installApi({
      '/api/assistant/config': ASSISTANT_CONFIG,
      '/api/assistant': () => {
        asks += 1
        if (asks === 1) {
          throw new AxiosError('boom', '500', undefined, undefined, {
            status: 500,
            statusText: 'Server Error',
            data: { detail: 'assistant exploded' },
            headers: {},
            config: undefined as never,
          })
        }
        return {
          reply: 'Recovered answer',
          provider: 'gemini',
          model: 'gemini-3.8-flash',
          context_used: [],
          suggestions: [],
          fallback: false,
          retryable: false,
        } satisfies AssistantReply
      },
    })
    renderAssistant()
    await openAssistant()

    await userEvent.type(screen.getByLabelText(/your question/i), 'Hello')
    await userEvent.click(screen.getByRole('button', { name: /send/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/assistant exploded/i)
    // The request finished and the failed prompt can be retried without retyping.
    expect(screen.queryByText(/thinking/i)).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /^retry$/i }))

    expect(await screen.findByText('Recovered answer')).toBeInTheDocument()
    expect(asks).toBe(2)
  })
})
