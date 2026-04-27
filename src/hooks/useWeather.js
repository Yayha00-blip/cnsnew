import { useEffect, useState } from 'react'

const BASE = 'https://api.open-meteo.com/v1/forecast'

export function useWeather(city = { name:'Rabat', lat:34.02, lng:-6.84 }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchWeather() {
      try {
        const url = `${BASE}?latitude=${city.lat}&longitude=${city.lng}&current=temperature_2m,wind_speed_10m,precipitation,weather_code,relative_humidity_2m&hourly=temperature_2m,wind_speed_10m&timezone=Africa%2FCasablanca&forecast_days=2`
        const res = await fetch(url)
        const json = await res.json()
        setData(json)
      } catch (e) {
        setError(e?.message ?? 'Erreur météo')
        setData({ current: { temperature_2m: 20, wind_speed_10m: 18, precipitation: 0, relative_humidity_2m: 67, time: new Date().toISOString() } })
      } finally {
        setLoading(false)
      }
    }

    fetchWeather()
    const id = setInterval(fetchWeather, 5 * 60 * 1000)
    return () => clearInterval(id)
  }, [city.lat, city.lng])

  return { data, loading, error, ...(data || {}) }
}