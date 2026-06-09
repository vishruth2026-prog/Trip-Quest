import React, { useEffect, useState } from 'react'
import { searchPlace } from '../lib/nominatim'
import parseGoogleMapsLink from '../lib/parseGoogleMapsLink'

type Props = {
  open: boolean
  onClose: () => void
  onSave: (place: any) => void
}

const categories = ['Hotel','Beach','Cafe','Restaurant','Attraction','Shopping','Park','Transport','Other']

export default function AddLocationModal({ open, onClose, onSave }: Props) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<any[]>([])
  const [pasteLink, setPasteLink] = useState('')
  const [selected, setSelected] = useState<any | null>(null)
  const [category, setCategory] = useState(categories[0])
  const [arrival, setArrival] = useState('09:00')
  const [duration, setDuration] = useState('1h')

  useEffect(() => { setResults([]); setSelected(null) }, [open])

  async function onSearch() {
    const r = await searchPlace(query)
    setResults(r || [])
  }

  async function onParseLink() {
    const parsed = parseGoogleMapsLink(pasteLink)
    if (parsed) setSelected(parsed)
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl card">
        <h3 className="text-lg font-semibold">Add Location</h3>

        <div className="grid md:grid-cols-2 gap-3 mt-3">
          <div>
            <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search place" className="w-full p-2 rounded bg-slate-700" />
            <div className="mt-2 flex gap-2">
              <button onClick={onSearch} className="px-3 py-1 bg-primary-500 rounded">Search</button>
            </div>

            <div className="mt-2 max-h-60 overflow-auto">
              {results.map(r => (
                <div key={r.osm_id} className="p-2 hover:bg-slate-700 rounded cursor-pointer" onClick={() => setSelected(r)}>
                  <div className="font-medium">{r.display_name.split(',')[0]}</div>
                  <div className="text-sm text-slate-400">{r.display_name}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm text-slate-400">Or paste Google Maps link</label>
            <input value={pasteLink} onChange={e=>setPasteLink(e.target.value)} className="w-full p-2 rounded bg-slate-700" />
            <div className="mt-2">
              <button onClick={onParseLink} className="px-3 py-1 bg-primary-500 rounded">Parse Link</button>
            </div>

            {selected && (
              <div className="mt-3 p-2 bg-slate-800 rounded">
                <div className="font-medium">{selected.name || selected.display_name}</div>
                <div className="text-sm text-slate-400">{selected.lat},{selected.lon}</div>
                <div className="mt-2">
                  <label className="text-sm text-slate-400">Category</label>
                  <select value={category} onChange={e=>setCategory(e.target.value)} className="w-full p-2 rounded bg-slate-700">
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div className="mt-2 grid grid-cols-2 gap-2">
                  <input value={arrival} onChange={e=>setArrival(e.target.value)} className="p-2 rounded bg-slate-700" />
                  <input value={duration} onChange={e=>setDuration(e.target.value)} className="p-2 rounded bg-slate-700" />
                </div>

                <div className="mt-3 flex justify-end gap-2">
                  <button onClick={onClose} className="px-3 py-1 rounded bg-slate-600">Cancel</button>
                  <button onClick={() => {
                    const normalized = { ...selected, category, arrival, duration }
                    // ensure lat/lon fields
                    if (normalized.lat && normalized.lon) {
                      normalized.lat = normalized.lat.toString()
                      normalized.lon = normalized.lon.toString()
                    }
                    onSave(normalized)
                    onClose()
                  }} className="px-3 py-1 rounded bg-primary-500">Save</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
