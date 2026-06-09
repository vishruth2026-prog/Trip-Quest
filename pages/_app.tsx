import '../styles/globals.css'
import type { AppProps } from 'next/app'
import { createClient } from '@supabase/supabase-js'
import { useEffect } from 'react'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
export const supabase = supabaseUrl ? createClient(supabaseUrl, supabaseAnonKey) : null

export default function App({ Component, pageProps }: AppProps) {
  useEffect(() => {
    // register service worker for basic offline support
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker?.register('/sw.js').catch(() => {})
    }
  }, [])

  return <Component {...pageProps} />
}
