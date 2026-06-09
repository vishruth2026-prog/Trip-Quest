import axios from 'axios'

export async function searchPlace(q: string) {
  try {
    const res = await axios.get('https://nominatim.openstreetmap.org/search', {
      params: { q, format: 'json', addressdetails: 1, limit: 8 }
    })
    return res.data
  } catch (e) {
    return []
  }
}
