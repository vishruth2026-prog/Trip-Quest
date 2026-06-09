import React, { useEffect, useState } from 'react'
import { recalculateDay, applyDelayToPlace, skipPlace } from '../lib/scheduler'

export default function DebugScheduler() {
  const [day, setDay] = useState<any>({ date: new Date().toISOString().slice(0,10), places: [
    { name: 'Hotel', lat: '52.5200', lon: '13.4050', duration: '1h', category: 'Hotel', arrival: '09:00' },
    { name: 'Brandenburg Gate', lat: '52.5163', lon: '13.3777', duration: '30m', category: 'Attraction' },
    { name: 'Cafe', lat: '52.5205', lon: '13.4095', duration: '45m', category: 'Cafe' }
  ] })

  useEffect(() => {
    (async ()=>{
      const r = await recalculateDay(day)
      setDay(r)
    })()
  }, [])

  return (
    <div className="p-6">
      <h2 className="text-xl">Debug Scheduler</h2>
      <pre className="bg-slate-800 rounded p-4 mt-3">{JSON.stringify(day, null, 2)}</pre>
      <div className="mt-3 flex gap-2">
        <button onClick={async ()=>{ setDay(await recalculateDay(applyDelayToPlace(day,1,15))) }} className="px-3 py-1 bg-primary-500 rounded">Delay place 2 by 15</button>
        <button onClick={async ()=>{ setDay(await recalculateDay(skipPlace(day,1))) }} className="px-3 py-1 bg-red-600 rounded">Skip place 2</button>
      </div>
    </div>
  )
}
