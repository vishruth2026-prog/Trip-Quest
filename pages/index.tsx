import Head from 'next/head'
import { useEffect, useMemo, useRef, useState } from 'react'
import TripCreator from '../components/TripCreator'
import DayTimeline from '../components/DayTimeline'
import { loadFromCache, saveToCache } from '../lib/sqliteCache'

export default function Home() {
  const [trip, setTrip] = useState<any | null>(null)
  const [activeDayIndex, setActiveDayIndex] = useState(0)

  useEffect(() => {
    // load cached trip if exists
    (async () => {
      const cached = await loadFromCache('active_trip')
      if (cached) setTrip(cached)
    })()
  }, [])

  useEffect(() => {
    if (trip) saveToCache('active_trip', trip)
  }, [trip])

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-inter">
      <Head>
        <title>TripQuest</title>
        <meta name="description" content="TripQuest - realtime itinerary execution" />
        <link rel="manifest" href="/manifest.json" />
      </Head>

      <main className="max-w-4xl mx-auto p-4">
        <header className="py-6">
          <h1 className="text-3xl font-semibold">TripQuest</h1>
          <p className="text-slate-400">Realtime itinerary execution for modern travelers</p>
        </header>

        {!trip ? (
          <TripCreator onCreate={(t: any) => setTrip(t)} />
        ) : (
          <DayTimeline trip={trip} setTrip={setTrip} activeDayIndex={activeDayIndex} setActiveDayIndex={setActiveDayIndex} />
        )}
      </main>
    </div>
  )
}
