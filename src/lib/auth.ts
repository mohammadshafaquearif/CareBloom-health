import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from './supabase'

const DEMO_USER_KEY = 'carebloom.demoAuth.v1'

interface DemoAuthState {
  email: string
  name: string
  role: 'patient' | 'clinic_staff'
}

const STAFF_ROLES = new Set(['clinic_staff', 'admin', 'doctor', 'nurse'])

export const isStaffSession = (s: Session | null) =>
  STAFF_ROLES.has(String(s?.user?.app_metadata?.role ?? ''))

function readDemoAuth(): DemoAuthState | null {
  try {
    const raw = localStorage.getItem(DEMO_USER_KEY)
    return raw ? (JSON.parse(raw) as DemoAuthState) : null
  } catch {
    return null
  }
}

export async function signInWithEmail(email: string, password: string): Promise<{ error?: string }> {
  if (!supabase) {
    const role = email.toLowerCase().includes('staff') || email.toLowerCase().includes('admin') || email.toLowerCase().includes('ops')
      ? 'clinic_staff'
      : 'patient'
    localStorage.setItem(
      DEMO_USER_KEY,
      JSON.stringify({ email, name: email.split('@')[0], role } satisfies DemoAuthState),
    )
    window.dispatchEvent(new CustomEvent('carebloom-auth-change'))
    return {}
  }
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  return error ? { error: error.message } : {}
}

export async function signUpWithEmail(
  email: string,
  password: string,
  fullName: string,
): Promise<{ error?: string; needsConfirmation?: boolean }> {
  if (!supabase) {
    localStorage.setItem(
      DEMO_USER_KEY,
      JSON.stringify({ email, name: fullName || email.split('@')[0], role: 'patient' } satisfies DemoAuthState),
    )
    window.dispatchEvent(new CustomEvent('carebloom-auth-change'))
    return {}
  }
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${window.location.origin}/my-visits`,
    },
  })
  if (error) return { error: error.message }
  if (!data.session) return { needsConfirmation: true }
  return {}
}

export async function signInWithGoogle(redirectPath = '/my-visits'): Promise<{ error?: string }> {
  if (!supabase) {
    return {
      error:
        'Supabase URL & Publishable Key are not set in .env yet. Add your Supabase project keys and enable Google Provider in Supabase Auth to use Google Sign-In.',
    }
  }
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}${redirectPath}`,
    },
  })
  return error ? { error: error.message } : {}
}

export function useSession() {
  const [session, setSession] = useState<Session | null>(null)
  const [demoAuth, setDemoAuth] = useState<DemoAuthState | null>(readDemoAuth)
  const [ready, setReady] = useState(!isSupabaseConfigured)

  useEffect(() => {
    const syncDemo = () => setDemoAuth(readDemoAuth())
    window.addEventListener('carebloom-auth-change', syncDemo)

    if (!supabase) {
      return () => window.removeEventListener('carebloom-auth-change', syncDemo)
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setReady(true)
    })
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => {
      window.removeEventListener('carebloom-auth-change', syncDemo)
      data.subscription.unsubscribe()
    }
  }, [])

  const signInDemo = (email: string, role: 'patient' | 'clinic_staff' = 'clinic_staff') => {
    const next: DemoAuthState = { email, name: email.split('@')[0], role }
    try {
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(next))
    } catch {
      /* ignore */
    }
    setDemoAuth(next)
  }

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut()
    }
    try {
      localStorage.removeItem(DEMO_USER_KEY)
    } catch {
      /* ignore */
    }
    setDemoAuth(null)
    window.dispatchEvent(new CustomEvent('carebloom-auth-change'))
  }

  const staff = isSupabaseConfigured ? isStaffSession(session) : demoAuth?.role === 'clinic_staff'
  const isLoggedIn = isSupabaseConfigured ? Boolean(session) : Boolean(demoAuth)
  const userId = isSupabaseConfigured ? session?.user?.id ?? null : demoAuth ? 'demo-user' : null
  const email = isSupabaseConfigured ? session?.user?.email : demoAuth?.email
  const displayName = isSupabaseConfigured
    ? (session?.user?.user_metadata?.full_name as string | undefined) ||
      (session?.user?.user_metadata?.name as string | undefined) ||
      session?.user?.email?.split('@')[0]
    : demoAuth?.name

  return {
    session,
    ready,
    staff,
    isLoggedIn,
    userId,
    email,
    displayName,
    hasAuthSession: isSupabaseConfigured ? Boolean(session) : Boolean(demoAuth),
    signInDemo,
    signOut,
  }
}
