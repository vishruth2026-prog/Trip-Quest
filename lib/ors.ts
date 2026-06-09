import axios from 'axios'

const ORS_KEY = process.env.NEXT_PUBLIC_ORS_KEY || ''
const USE_MOCK = process.env.NEXT_PUBLIC_ORS_MOCK === 'true' || !ORS_KEY

function haversineKm(a: [number, number], b: [number, number]) {
  const toRad = (v: number) => (v * Math.PI) / 180
  const lat1 = a[1]
  const lon1 = a[0]
  const lat2 = b[1]
  const lon2 = b[0]
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const radLat1 = toRad(lat1)
  const radLat2 = toRad(lat2)
  const x = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(radLat1) * Math.cos(radLat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x))
  return R * c
}

// Mock mapping as requested: realistic mock travel data
const MOCK_BUCKETS = [
  { km: 1.2, meters: 1200, seconds: 4 * 60 },
  { km: 2.8, meters: 2800, seconds: 8 * 60 },
  { km: 5.1, meters: 5100, seconds: 15 * 60 },
  { km: 8.4, meters: 8400, seconds: 22 * 60 },
]

function mockRoute(a: [number, number], b: [number, number]) {
  const km = haversineKm(a, b)
  // find closest bucket by km
  let best = MOCK_BUCKETS[0]
  let bestDiff = Math.abs(km - best.km)
  for (const bucket of MOCK_BUCKETS) {
    const d = Math.abs(km - bucket.km)
    if (d < bestDiff) { best = bucket; bestDiff = d }
  }
  return { distance: best.meters, duration: best.seconds }
}

export async function getRouteInfo(a: [number, number], b: [number, number]) {
  if (USE_MOCK) {
    // return mocked realistic values
    return mockRoute(a, b)
  }

  const res = await axios.post('https://api.openrouteservice.org/v2/directions/driving-car/geojson', {
    coordinates: [a, b]
  }, {
    headers: { Authorization: ORS_KEY, 'Content-Type': 'application/json' }
  })

  const props = res.data.features[0].properties.summary
  return { distance: props.distance, duration: props.duration }
}

