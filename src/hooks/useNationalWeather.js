import { useEffect, useMemo, useState } from 'react'

const BASE = 'https://api.open-meteo.com/v1/forecast'

const CITIES = [
  { name:'Rabat', lat:34.02, lng:-6.84, region:'Rabat-Salé-Kénitra' },
  { name:'Casablanca', lat:33.57, lng:-7.59, region:'Casablanca-Settat' },
  { name:'Marrakech', lat:31.63, lng:-8.00, region:'Marrakech-Safi' },
  { name:'Fès', lat:33.99, lng:-5.00, region:'Fès-Meknès' },
  { name:'Agadir', lat:30.42, lng:-9.60, region:'Souss-Massa' },
  { name:'Tanger', lat:35.77, lng:-5.81, region:'Tanger-Tétouan-Al Hoceïma' },
  { name:'Oujda', lat:34.68, lng:-1.91, region:'Oriental' },
  { name:'Laâyoune', lat:27.15, lng:-13.20, region:'Laâyoune-Sakia El Hamra' },
  { name:'Dakhla', lat:23.72, lng:-15.94, region:'Dakhla-Oued Ed-Dahab' },
]

function buildFallback(city) {
  return {
    city: city.name,
    region: city.region,
    lat: city.lat,
    lng: city.lng,
    current: {
      temperature_2m: 20,
      wind_speed_10m: 16,
      precipitation: 0,
      relative_humidity_2m: 67,
      weather_code: 1,
      time: new Date().toISOString(),
    },
    hourly: {
      time: Array.from({ length: 24 }, (_, i) => new Date(Date.now() + i * 3600000).toISOString()),
      temperature_2m: Array.from({ length: 24 }, (_, i) => 19 + Math.sin(i / 3) * 4),
      wind_speed_10m: Array.from({ length: 24 }, (_, i) => 12 + Math.cos(i / 4) * 5),
      precipitation: Array.from({ length: 24 }, () => 0),
      relative_humidity_2m: Array.from({ length: 24 }, (_, i) => 62 + Math.sin(i / 5) * 8),
    }
  }
}

export function useNationalWeather() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchAll() {
      try {
        const results = await Promise.all(CITIES.map(async city => {
          const url = `${BASE}?latitude=${city.lat}&longitude=${city.lng}&current=temperature_2m,wind_speed_10m,precipitation,weather_code,relative_humidity_2m&hourly=temperature_2m,wind_speed_10m,precipitation,relative_humidity_2m&timezone=Africa%2FCasablanca&forecast_days=2`
          const res = await fetch(url)
          const json = await res.json()
          return { city: city.name, region: city.region, lat: city.lat, lng: city.lng, ...json }
        }))
        setData(results)
      } catch (e) {
        setError(e?.message ?? 'Erreur météo nationale')
        setData(CITIES.map(buildFallback))
      } finally {
        setLoading(false)
      }
    }

    fetchAll()
    const id = setInterval(fetchAll, 10 * 60 * 1000)
    return () => clearInterval(id)
  }, [])

  const summary = useMemo(() => {
    if (!data.length) return null
    const currentTemps = data.map(d => Number(d?.current?.temperature_2m ?? 0))
    const currentWind = data.map(d => Number(d?.current?.wind_speed_10m ?? 0))
    const currentRain = data.map(d => Number(d?.current?.precipitation ?? 0))
    const currentHumidity = data.map(d => Number(d?.current?.relative_humidity_2m ?? 0))
    const hottest = data.reduce((a, b) => (Number(b?.current?.temperature_2m ?? -999) > Number(a?.current?.temperature_2m ?? -999) ? b : a), data[0])
    const windiest = data.reduce((a, b) => (Number(b?.current?.wind_speed_10m ?? -999) > Number(a?.current?.wind_speed_10m ?? -999) ? b : a), data[0])
    const rainy = data.reduce((a, b) => (Number(b?.current?.precipitation ?? -999) > Number(a?.current?.precipitation ?? -999) ? b : a), data[0])
    const avg = arr => arr.reduce((s, v) => s + v, 0) / arr.length
    return {
      avgTemp: avg(currentTemps),
      avgWind: avg(currentWind),
      avgRain: avg(currentRain),
      avgHumidity: avg(currentHumidity),
      hottest,
      windiest,
      rainy,
    }
  }, [data])

  return { data, summary, loading, error }
}