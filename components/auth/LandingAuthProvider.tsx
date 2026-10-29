'use client'

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import Alert from '@/components/ui/Alert'
import LoginForm from './LoginForm'
import SignupForm from './SignupForm'
import Modal from '@/components/Modal'

type AuthMode = 'login' | 'signup'
type LandingAuthContextValue = { openAuth: (mode: AuthMode) => void }

const LandingAuthContext = createContext<LandingAuthContextValue | null>(null)

export function useLandingAuth() {
  const context = useContext(LandingAuthContext)
  if (!context) throw new Error('useLandingAuth must be used inside LandingAuthProvider')
  return context
}

export default function LandingAuthProvider({
  children,
  configured,
}: {
  children: ReactNode
  configured: boolean
}) {
  const [mode, setMode] = useState<AuthMode | null>(null)
  const openAuth = useCallback((nextMode: AuthMode) => setMode(nextMode), [])
  const value = useMemo(() => ({ openAuth }), [openAuth])
  const close = useCallback(() => setMode(null), [])

  return (
    <LandingAuthContext.Provider value={value}>
      {children}
      {mode && (
        <Modal
          title={mode === 'login' ? 'Welcome back' : 'Join Argomart'}
          description={mode === 'login' ? 'Log in to your account to continue.' : 'Create one account to browse or share produce.'}
          onClose={close}
          wide
        >
          <div className="mb-5 grid grid-cols-2 rounded-full bg-[#F6F5EF] p-1" role="tablist" aria-label="Account access">
            <button
              type="button"
              role="tab"
              id="landing-auth-login-tab"
              aria-selected={mode === 'login'}
              aria-controls="landing-auth-panel"
              onClick={() => setMode('login')}
              className={`min-h-12 rounded-full px-4 text-sm font-semibold transition ${mode === 'login' ? 'bg-[#0F4F3E] text-white' : 'text-gray-600 hover:text-gray-900'}`}
            >
              Log in
            </button>
            <button
              type="button"
              role="tab"
              id="landing-auth-signup-tab"
              aria-selected={mode === 'signup'}
              aria-controls="landing-auth-panel"
              onClick={() => setMode('signup')}
              className={`min-h-12 rounded-full px-4 text-sm font-semibold transition ${mode === 'signup' ? 'bg-[#0F4F3E] text-white' : 'text-gray-600 hover:text-gray-900'}`}
            >
              Sign up
            </button>
          </div>

          {!configured && (
            <Alert variant="info" className="mb-5">
              Neon Auth is not connected yet. Add its URL and cookie secret to <code className="font-mono text-xs">.env.local</code>, then restart the app.
            </Alert>
          )}

          <div
            id="landing-auth-panel"
            role="tabpanel"
            aria-labelledby={mode === 'login' ? 'landing-auth-login-tab' : 'landing-auth-signup-tab'}
          >
            {mode === 'login' ? (
              <LoginForm nextPath="/app" onSignupRequest={() => setMode('signup')} />
            ) : (
              <SignupForm onLoginRequest={() => setMode('login')} />
            )}
          </div>
        </Modal>
      )}
    </LandingAuthContext.Provider>
  )
}
