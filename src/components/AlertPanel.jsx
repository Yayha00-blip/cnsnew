import { useEffect, useMemo, useRef, useState } from 'react'
import './MapPanel.css'

const L = window.L
const LAYERS = ['TOUS', 'TEMPÉRATURE', 'VENT', 'PLUIE', 'HUMIDITÉ']

function severityColor(temp, wind, rain) {
  if (rain >= 15) return '#3b82f6'
  if (temp >= 38) return '#f97316'
  if (wind >= 50) return '#eab308'
  return '#22c55e'
}

export default function MapPanel({ nationalWeather = [], selectedAlert, activeLayer, setActiveLayer }) {
  const mapRef = useRef(null)
  const mapInst = useRef(null)
  const markersRef = useRef([])
  const [popup, setPopup] = useState(null)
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

    L.polyline([[35.8,-5.7],[35.0,-4.5],[34.2,-2.9],[33.4,-1.4]], {
      color:'#3b82f655', weight:2, dashArray:'8 4',
    }).bindTooltip('Façade atlantique suivie', { className:'map-tooltip' }).addTo(map)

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
      marker.on('click', () => setPopup(city))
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

      <div ref={mapRef} className="map-container" />

      <div className="map-stats">
        {cities.slice(0, 5).map(city => (
          <div key={city.city} className="mini-card">
            <div className="mini-city">{city.city}</div>
            <div className="mini-val">{Number(city.current?.temperature_2m ?? 0).toFixed(1)}°C</div>
            <div className="mini-sub">Vent {Math.round(city.current?.wind_speed_10m ?? 0)} km/h · Pluie {Number(city.current?.precipitation ?? 0).toFixed(1)} mm</div>
          </div>
        ))}
      </div>

      {popup && (
        <div className="map-popup fade-in">
          <button className="popup-close" onClick={() => setPopup(null)}>✕</button>
          <div className="popup-title">{popup.city}</div>
          <div className="popup-body">
            <div>{popup.region}</div>
            <div>Température: {Number(popup.current?.temperature_2m ?? 0).toFixed(1)}°C</div>
            <div>Vent: {Math.round(popup.current?.wind_speed_10m ?? 0)} km/h</div>
            <div>Pluie: {Number(popup.current?.precipitation ?? 0).toFixed(1)} mm</div>
            <div>Humidité: {Math.round(popup.current?.relative_humidity_2m ?? 0)}%</div>
          </div>
        </div>
      )}

      

      <div className="coords">{coords}</div>
    </section>
  )
}