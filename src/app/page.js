'use client'

import { useEffect } from 'react'
import { supabase } from '@/lib/supabase'

export default function Home() {
  useEffect(() => {
    async function testConnection() {
      const { data, error } = await supabase.from('clients').select('*').limit(1)
      console.log('DATA:', data)
      console.log('ERROR:', error)
    }

    testConnection()
  }, [])

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">Supabase Connection Test</h1>
      <p>Open browser console and check the result.</p>
    </main>
  )
}