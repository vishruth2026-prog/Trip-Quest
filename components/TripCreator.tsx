import React, { useState } from 'react'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'

type Props = { onCreate: (trip: any) => void }

export default function TripCreator({ onCreate }: Props) {
  const [name, setName] = useState('My Trip')
  const [start, setStart] = useState<Date | null>(new Date())
  const [end, setEnd] = useState<Date | null>(new Date(Date.now() + 24 * 60 * 60 * 1000))

  function buildDays(s: Date, e: Date) {
    const days: any[] = []
    const cur = new Date(s)
    while (cur <= e) {
      days.push({ date: cur.toISOString().slice(0, 10), places: [] })
      cur.setDate(cur.getDate() + 1)
    }
    return days
  }

  return (
    <div className="card">
      <h2 className="text-xl font-semibold mb-2">Create New Trip</h2>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <input className="p-2 rounded bg-slate-700" value={name} onChange={e => setName(e.target.value)} />
        <div>
          <label className="text-sm text-slate-400">Start</label>
          <DatePicker selected={start} onChange={(d) => setStart(d)} className="p-2 rounded bg-slate-700" />
        </div>
        <div>
          <label className="text-sm text-slate-400">End</label>
          <DatePicker selected={end} onChange={(d) => setEnd(d)} className="p-2 rounded bg-slate-700" />
        </div>
      </div>
      <div className="mt-4">
        <button
          className="px-4 py-2 bg-primary-500 rounded-md"
          onClick={() => {
            if (!start || !end) return
            const trip = { name, start: start.toISOString(), end: end.toISOString(), days: buildDays(start, end) }
            onCreate(trip)
          }}
        >
          Create Trip
        </button>
      </div>
    </div>
  )
}
