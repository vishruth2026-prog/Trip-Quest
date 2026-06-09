export default function parseGoogleMapsLink(url: string) {
  try {
    // simple parsing: look for @lat,lon
    const m = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)
    if (m) {
      return { lat: m[1], lon: m[2], name: 'Pinned place', mapsLink: url }
    }
    // fallback: query param q
    const u = new URL(url)
    const q = u.searchParams.get('q')
    return { name: q || url, lat: null, lon: null, mapsLink: url }
  } catch (e) { return null }
}
