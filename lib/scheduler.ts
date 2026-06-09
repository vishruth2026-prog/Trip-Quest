import { getRouteInfo } from './ors'

function parseDurationToMinutes(d: any): number {
  if (!d) return 60
  const s = String(d).toLowerCase()
  if (s.includes('15')) return 15
  if (s.includes('30')) return 30
  if (s.includes('45')) return 45
  if (s.includes('2') && s.includes('hour')) return 120
  const hMatch = s.match(/(\d+(?:\.\d+)?)h/)
  if (hMatch) return Math.round(parseFloat(hMatch[1]) * 60)
  const mMatch = s.match(/(\d+)m/)
  if (mMatch) return parseInt(mMatch[1], 10)
  const num = parseInt(s.replace(/[^0-9]/g, ''), 10)
  if (!isNaN(num)) return num
  return 60
}

function timeStringToDate(dayISO: string, timeStr: string) {
  // Expect timeStr like '09:00' or '9:00'
  const hhmm = timeStr || '09:00'
  const iso = `${dayISO}T${hhmm}:00`
  return new Date(iso)
}

function pad(n: number) { return n < 10 ? `0${n}` : `${n}` }

function dateToTimeString(d: Date) { return `${pad(d.getHours())}:${pad(d.getMinutes())}` }

export async function recalculateDay(day: any, reminderBufferMinutes = 10, now: Date | null = null) {
  // day: { date: 'YYYY-MM-DD', places: Array }
  if (!day) return day
  const places = day.places || []

  let prevDeparture: Date | null = null
  let cumulativeShift = 0 // minutes

  for (let i = 0; i < places.length; i++) {
    const p = places[i]
    // normalize lat/lon
    const lat = p.lat || p.latitude || p.lat?.toString()
    const lon = p.lon || p.longitude || p.lon?.toString()
    p._lat = lat
    p._lon = lon

    p.durationMinutes = parseDurationToMinutes(p.duration)

    let arrivalDate: Date
    if (i === 0) {
      if (p.arrival) arrivalDate = timeStringToDate(day.date, p.arrival)
      else arrivalDate = timeStringToDate(day.date, '09:00')
      // apply cumulative shift (should be 0 at start)
      if (cumulativeShift) arrivalDate = new Date(arrivalDate.getTime() + cumulativeShift * 60000)
    } else {
      // compute travel from previous place to this
      let travel = { distance: 0, duration: 0 }
      const prev = places[i - 1]
      if (prev && prev._lon && prev._lat && p._lon && p._lat) {
        try {
          const info = await getRouteInfo([+prev._lon, +prev._lat], [+p._lon, +p._lat])
          travel = { distance: info.distance || 0, duration: info.duration || 0 }
        } catch (e) {
          travel = { distance: 0, duration: 0 }
        }
      }

      p.travel = travel

      // prevDeparture should be set
      if (!prevDeparture) {
        // fallback to today's 09:00
        prevDeparture = timeStringToDate(day.date, '09:00')
      }

      // arrival = prevDeparture + travel.duration + cumulativeShift
      arrivalDate = new Date(prevDeparture.getTime() + (travel.duration || 0) * 1000 + cumulativeShift * 60000)
    }

    // set computed arrival
    p.arrival = dateToTimeString(arrivalDate)
    p.arrivalISO = arrivalDate.toISOString()

    // compute reminder: arrival - travel.duration - buffer
    const travelForReminder = p.travel ? (p.travel.duration || 0) : 0
    const reminderDate = new Date(arrivalDate.getTime() - travelForReminder * 1000 - reminderBufferMinutes * 60000)
    p.reminderISO = reminderDate.toISOString()

    // after visiting p, departure = arrival + stay
    prevDeparture = new Date(arrivalDate.getTime() + (p.durationMinutes || 0) * 60000)

    // if this place has an attached delay that should shift following places
    const delay = p.delayMinutes ? parseInt(p.delayMinutes as any, 10) : 0
    if (delay && !isNaN(delay)) cumulativeShift += delay

    // clean travel for first place
    if (i === 0 && !p.travel) p.travel = { distance: 0, duration: 0 }
  }

  // compute current and next indices based on now
  if (!now) now = new Date()
  let currentIndex: number | null = null
  let nextIndex: number | null = null
  for (let i = 0; i < places.length; i++) {
    const p = places[i]
    const arrival = new Date(p.arrivalISO)
    const departure = new Date(arrival.getTime() + (p.durationMinutes || 0) * 60000)
    p._arrivalDate = arrival.toISOString()
    p._departureDate = departure.toISOString()
    if (arrival <= now && now < departure) {
      currentIndex = i
      nextIndex = i + 1 < places.length ? i + 1 : null
      break
    }
    if (now < arrival) {
      nextIndex = i
      currentIndex = i - 1 >= 0 ? i - 1 : 0
      break
    }
  }
  if (currentIndex === null) {
    // either before first or after last
    if (places.length === 0) { currentIndex = -1; nextIndex = null }
    else {
      const last = places[places.length - 1]
      const lastDeparture = new Date(last._departureDate)
      if (now >= lastDeparture) { currentIndex = places.length - 1; nextIndex = null }
      else { currentIndex = 0; nextIndex = 1 }
    }
  }

  day.places = places
  day._currentIndex = currentIndex
  day._nextIndex = nextIndex
  return day
}

export function applyDelayToPlace(day: any, index: number, minutes: number) {
  if (!day || !day.places || !day.places[index]) return day
  const p = day.places[index]
  p.delayMinutes = (p.delayMinutes || 0) + minutes
  return day
}

export function skipPlace(day: any, index: number) {
  if (!day || !day.places) return day
  day.places.splice(index, 1)
  return day
}
