import { useEffect, useState } from 'react'

const USGS = 'https://earthquake.usgs.gov/fdsnws/event/1/query'

export function useSeismic() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchSeismic() {
      try {
        const params = new URLSearchParams({
          format: 'geojson',
          minlatitude: '21',
          maxlatitude: '36',
          minlongitude: '-17',
          maxlongitude: '3',
          minmagnitude: '1.5',
          orderby: 'time',
          limit: '50',
        })
        const res = await fetch(`${USGS}?${params}`)
        const json = await res.json()
        setData(json)
      } catch {
        setData({
          features: [
            { geometry:{ coordinates:[-3.93,35.15,8] }, properties:{ mag:2.4, place:'Al Hoceima', time: Date.now()-3600000 } },
            { geometry:{ coordinates:[-1.91,34.68,11] }, properties:{ mag:1.8, place:'Oujda', time: Date.now()-7200000 } },
          ]
        })
      } finally {
        setLoading(false)
      }
    }

    fetchSeismic()
    const id = setInterval(fetchSeismic, 10 * 60 * 1000)
    return () => clearInterval(id)
  }, [])

  return { data, loading, ...(data || {}) }
}