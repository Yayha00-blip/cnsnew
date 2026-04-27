import { useEffect, useMemo, useRef, useState } from 'react'
import './MapPanel.css'

const L = window.L
const LAYERS = ['', '', '', '', '']

function severityColor(temp, wind, rain) {
  if (rain >= 15) return '#3b82f6'
  if (temp >= 38) return '#f97316'
  if (wind >= 50) return '#eab308'
  return '#22c55e'
}

export default function MapPanel({ nationalWeather = [], activeLayer, setActiveLayer }) {
  const mapRef = useRef(null)
  const mapInst = useRef(null)
  const markersRef = useRef([])
  const [coords, setCoords] = useState('31.7917°N  7.0926°O')
  const cities = useMemo(() => nationalWeather || [], [nationalWeather])

  useEffect(() => {
    if (mapInst.current || !L) return

    const map = L.map(mapRef.current, {
      center: [31.79, -7.09],
      zoom: 5.3,
      zoomControl: false,
      attributionControl: false,
    })

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      subdomains: 'abcd',
      maxZoom: 18,
    }).addTo(map)

    L.control.zoom({ position: 'bottomright' }).addTo(map)
    L.control.attribution({ position: 'bottomleft', prefix: '© CartoDB · OpenStreetMap' }).addTo(map)

    L.rectangle([[21, -17], [36, 0]], {
      color: '#1e3a5f',
      weight: 1,
      fill: false,
      dashArray: '4 4',
      opacity: 0.45,
    }).addTo(map)

    map.on('mousemove', e => {
      const { lat, lng } = e.latlng
      setCoords(`${lat.toFixed(4)}°N  ${Math.abs(lng).toFixed(4)}°${lng < 0 ? 'O' : 'E'}`)
    })

    mapInst.current = map
    return () => {
      map.remove()
      mapInst.current = null
    }
  }, [])

  useEffect(() => {
    if (!mapInst.current || !L) return
    markersRef.current.forEach(m => mapInst.current.removeLayer(m))
    markersRef.current = []

    cities.forEach(city => {
      const cur = city.current || {}
      const color = severityColor(Number(cur.temperature_2m ?? 0), Number(cur.wind_speed_10m ?? 0), Number(cur.precipitation ?? 0))
      const html = `
        <div style="position:relative;display:flex;flex-direction:column;align-items:center">
          <div style="width:24px;height:24px;border-radius:50%;background:${color}22;border:2px solid ${color};display:flex;align-items:center;justify-content:center;box-shadow:0 0 14px ${color}77;">
            <div style="width:8px;height:8px;border-radius:50%;background:${color}"></div>
          </div>
          <div style="background:rgba(10,14,26,.95);border:1px solid ${color}66;color:${color};font-family:Rajdhani,sans-serif;font-size:10px;font-weight:700;letter-spacing:1px;padding:1px 6px;border-radius:3px;margin-top:3px;white-space:nowrap;">${city.city}</div>
        </div>`
      const marker = L.marker([city.lat, city.lng], { icon: L.divIcon({ className:'', html, iconSize:[80,50], iconAnchor:[40,12] }) }).addTo(mapInst.current)
      marker.bindTooltip(`${city.city} · ${Number(cur.temperature_2m ?? 0).toFixed(1)}°C · vent ${Math.round(cur.wind_speed_10m ?? 0)} km/h`, { className:'map-tooltip' })
      markersRef.current.push(marker)
    })
  }, [cities])

  return (
    <section className="map-panel">
      <div className="layer-btns">
        {LAYERS.map(l => (
          <button key={l} className={`layer-btn ${activeLayer === l ? 'active' : ''}`} onClick={() => setActiveLayer(l)}>{l}</button>
        ))}
      </div>

      <div className="map-overlay">
        <div className="overlay-title">Royaume du Maroc · météo horaire</div>
        <div className="overlay-sub">
          {cities.length} villes suivies · mise à jour Open-Meteo
        </div>
        <div className="overlay-grid">
          {cities.slice(0, 6).map(city => (
            <div key={city.city} className="overlay-card">
              <div className="overlay-city">{city.city}</div>
              <div className="overlay-temp">{Number(city.current?.temperature_2m ?? 0).toFixed(1)}°C</div>
              <div className="overlay-meta">
                Vent {Math.round(city.current?.wind_speed_10m ?? 0)} km/h
              </div>
            </div>
          ))}
        </div>
      </div>

      <div ref={mapRef} className="map-container" />

      <div className="legend">
        <div className="label" style={{ marginBottom: 6 }}>Légende</div>
        {[
          { color:'#22c55e', label:'Calme' },
          { color:'#eab308', label:'Vent fort' },
          { color:'#f97316', label:'Chaleur' },
          { color:'#3b82f6', label:'Pluie / humidité' },
        ].map(it => (
          <div key={it.label} className="legend-item">
            <div className="legend-dot" style={{ background:it.color, boxShadow:`0 0 5px ${it.color}` }} />
            <span>{it.label}</span>
          </div>
        ))}
      </div>

      <div className="coords">{coords}</div>
    </section>
  )
}