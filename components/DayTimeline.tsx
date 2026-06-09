import React, { useEffect, useRef, useState } from 'react'
import AddLocationModal from './AddLocationModal'
import { getRouteInfo } from '../lib/ors'
import { recalculateDay, applyDelayToPlace, skipPlace } from '../lib/scheduler'

export default function DayTimeline({ trip, setTrip, activeDayIndex, setActiveDayIndex }: any) {
  const day = trip.days[activeDayIndex]
  const [modalOpen, setModalOpen] = useState(false)
  const listRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    // auto-scroll to current place index provided by scheduler
    const idx = typeof day._currentIndex === 'number' ? day._currentIndex : 0
    const target = Math.max(0, Math.min(day.places.length - 1, idx))
    const child = listRef.current?.children[target]
    child?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [day])

  async function addPlace(p: any) {
    const newPlace = { ...p }
    const updated = { ...trip }
    updated.days[activeDayIndex].places.push(newPlace)
    // use scheduler to recalc entire day after adding
    updated.days[activeDayIndex] = await recalculateDay(updated.days[activeDayIndex])
    setTrip(updated)
  }

  async function handleDelay(index: number, minutes: number) {
    const updated = { ...trip }
    updated.days[activeDayIndex] = applyDelayToPlace(updated.days[activeDayIndex], index, minutes)
    updated.days[activeDayIndex] = await recalculateDay(updated.days[activeDayIndex])
    setTrip(updated)
  }

  async function handleSkip(index: number) {
    const updated = { ...trip }
    updated.days[activeDayIndex] = skipPlace(updated.days[activeDayIndex], index)
    updated.days[activeDayIndex] = await recalculateDay(updated.days[activeDayIndex])
    setTrip(updated)
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">{trip.name} — {day.date}</h2>
        <div className="flex gap-2">
          <button onClick={()=>setModalOpen(true)} className="px-3 py-1 bg-primary-500 rounded">Add Location</button>
          <button onClick={()=>{ setActiveDayIndex(Math.max(0, activeDayIndex-1)) }} className="px-3 py-1 bg-slate-700 rounded">Prev</button>
          <button onClick={()=>{ setActiveDayIndex(Math.min(trip.days.length-1, activeDayIndex+1)) }} className="px-3 py-1 bg-slate-700 rounded">Next</button>
        </div>
      </div>

      <div ref={listRef} className="mt-4 space-y-3 max-h-[60vh] overflow-auto">
        {day.places.map((p: any, i: number) => {
          const isCurrent = typeof day._currentIndex === 'number' && i === day._currentIndex
          const isNext = typeof day._nextIndex === 'number' && i === day._nextIndex
          return (
            <div key={i} className={`card ${isCurrent ? 'ring-1 ring-blue-400 bg-slate-800' : isNext ? 'border-l-4 border-blue-500 bg-slate-800' : ''}`}>
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">{p.name || p.display_name}</div>
                  <div className="text-sm text-slate-400">{p.category} • {p.arrival} • Stay: {p.duration}</div>
                </div>
                <div className="text-sm text-slate-400">
                  {p.travel ? `${(p.travel.distance/1000).toFixed(1)} km • ${Math.round(p.travel.duration/60)} min from previous` : ''}
                </div>
              </div>
              {isNext && (
                <div className="mt-2 flex gap-2">
                  <button className="px-2 py-1 bg-slate-700 rounded" onClick={() => handleDelay(i, 15)}>Delay 15m</button>
                  <button className="px-2 py-1 bg-slate-700 rounded" onClick={() => handleDelay(i, 30)}>Delay 30m</button>
                  <button className="px-2 py-1 bg-red-600 rounded" onClick={() => { if (confirm('Skip this place?')) handleSkip(i) }}>Skip</button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <AddLocationModal open={modalOpen} onClose={()=>setModalOpen(false)} onSave={addPlace} />
    </div>
  )
}
