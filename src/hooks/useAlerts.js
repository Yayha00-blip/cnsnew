import { useEffect, useMemo, useState } from 'react'
import { AlertService } from '../services/websocket/alerts'

const BASE_ALERTS = [
  {
    id:'flood-rabat', kind:'flood', level:'critical', icon:'🌊', type:'INONDATION', loc:'Rabat-Salé-Kénitra',
    val:'ROUGE', unit:'', time:'Surveillance active', lat:34.02, lng:-6.84, color:'#3b82f6', mapLabel:'🌊 ROUGE', flash:true,
    detail:'Rabat-Salé — Inondation critique\nNiveau: ROUGE\nSurveillance hydrique renforcée\n⚠️ Vigilance maximale',
    tips:['Évacuer les zones basses immédiatement','Ne pas traverser les oueds en crue','Suivre les instructions des autorités'],
  },
  {
    id:'wind-casa', kind:'weather', level:'warning', icon:'🌬️', type:'VENT FORT', loc:'Grand Casablanca',
    val:'65', unit:'km/h', time:'Prévision 22h00', lat:33.57, lng:-7.59, color:'#eab308', mapLabel:'65km/h',
    detail:'Casablanca — Vent fort\nRafales prévues: 65 km/h\n⚠️ Prudence sur les axes côtiers',
    tips:['Sécuriser les objets extérieurs','Limiter les déplacements en zone côtière','Éviter la navigation de plaisance'],
  },
  {
    id:'heat-mke', kind:'weather', level:'warning', icon:'🌡️', type:'CANICULE', loc:'Marrakech-Safi',
    val:'41', unit:'°C', time:'Demain 14h00', lat:31.63, lng:-8.0, color:'#f97316', mapLabel:'41°C',
    detail:'Marrakech — Canicule\nTempérature max estimée: 41°C\n⚠️ Vigilance orange',
    tips:['Éviter les sorties entre 12h et 16h','Boire régulièrement','Surveiller les personnes vulnérables'],
  },
  {
    id:'marine-agadir', kind:'marine', level:'info', icon:'🌊', type:'HOULE', loc:'Agadir · Essaouira',
    val:'3.2', unit:'m', time:'Atlantique', lat:30.42, lng:-9.6, color:'#3b82f6', mapLabel:'3.2m',
    detail:'Littoral atlantique\nHauteur de houle observée: 3.2m\n✅ Suivi côtier en cours',
    tips:['Vigilance sur les jetées','Limiter les activités nautiques','Éviter les zones rocheuses exposées'],
  },
]

export function useAlerts({ weather, seismic }) {
  const [items, setItems] = useState(BASE_ALERTS)

  useEffect(() => {
    const service = new AlertService()
    const unsubscribe = service.onAlert(alert => {
      setItems(prev => {
        const next = [alert, ...prev.filter(a => a.id !== alert.id)]
        return next.slice(0, 8)
      })
    })
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    const temp = Number(weather?.current?.temperature_2m ?? 0)
    const wind = Number(weather?.current?.wind_speed_10m ?? 0)
    const rain = Number(weather?.current?.precipitation ?? 0)
    const topEq = seismic?.features?.[0]
    const mag = Number(topEq?.properties?.mag ?? 0)
    const coords = topEq?.geometry?.coordinates || []

    setItems(prev => {
      const dynamic = []
      if (temp >= 35) {
        dynamic.push({
          id:'dyn-heat', kind:'weather', level: temp >= 40 ? 'critical' : 'warning', icon:'🌡️', type:'TEMPÉRATURE ÉLEVÉE', loc:'Rabat',
          val: temp.toFixed(1), unit:'°C', time:'Mesure actuelle', lat:34.02, lng:-6.84, color:'#f97316', mapLabel:`${temp.toFixed(1)}°C',
          detail:`Rabat — Température actuelle\n${temp.toFixed(1)}°C observés\nSurveillance thermique en cours`,
          tips:['Limiter l’exposition au soleil','S’hydrater régulièrement','Réduire l’effort physique'],
        })
      }
      if (wind >= 45) {
        dynamic.push({
          id:'dyn-wind', kind:'weather', level:'warning', icon:'🌬️', type:'RAFales', loc:'Rabat',
          val: Math.round(wind), unit:'km/h', time:'Mesure actuelle', lat:34.02, lng:-6.84, color:'#06b6d4', mapLabel:`${Math.round(wind)}km/h`,
          detail:`Rabat — Vent soutenu\n${Math.round(wind)} km/h\nPrudence recommandée`,
          tips:['Sécuriser les objets extérieurs','Prudence au volant','Éviter les zones exposées'],
        })
      }
      if (rain > 15) {
        dynamic.push({
          id:'dyn-rain', kind:'flood', level:'warning', icon:'🌧️', type:'PLUIE SOUTENUE', loc:'Rabat',
          val: rain.toFixed(1), unit:'mm', time:'Mesure actuelle', lat:34.02, lng:-6.84, color:'#3b82f6', mapLabel:`${rain.toFixed(1)}mm`,
          detail:`Rabat — Précipitations\n${rain.toFixed(1)} mm observés\nSuivi hydrologique renforcé`,
          tips:['Éviter les points bas','Surveiller les écoulements','Limiter les déplacements inutiles'],
        })
      }
      if (mag >= 1.5 && coords.length >= 2) {
        dynamic.push({
          id:'dyn-seism', kind:'seismic', level: mag >= 3 ? 'warning' : 'watch', icon:'🔴', type:'SÉISME', loc: topEq?.properties?.place || 'Nord Maroc',
          val:`M ${mag.toFixed(1)}`, unit:'', time:'USGS récent', lat: coords[1], lng: coords[0], color:'#ef4444', mapLabel:`M${mag.toFixed(1)}`,
          detail:`${topEq?.properties?.place || 'Maroc'}\nMagnitude: ${mag.toFixed(1)}\nSource: USGS`,
          tips:['Rester calme','S’éloigner des structures fragiles','Suivre les consignes officielles'],
        })
      }

      const staticOnes = prev.filter(a => !a.id.startsWith('dyn-'))
      return [...dynamic, ...staticOnes].slice(0, 8)
    })
  }, [weather, seismic])

  const stats = useMemo(() => {
    const critical = items.filter(a => a.level === 'critical').length
    const watch = items.filter(a => a.level === 'watch' || a.level === 'warning').length
    const regions = new Set(items.map(a => a.loc)).size
    return [
      { val: critical, label: 'CRITIQUES', color: '--red2', bg: 'rgba(239,68,68,.1)', border: 'rgba(239,68,68,.2)' },
      { val: watch, label: 'EN VEILLE', color: '--orange', bg: 'rgba(249,115,22,.1)', border: 'rgba(249,115,22,.2)' },
      { val: Math.max(0, items.length - critical), label: 'ACTIVES', color: '--green', bg: 'rgba(34,197,94,.1)', border: 'rgba(34,197,94,.2)' },
      { val: regions, label: 'RÉGIONS', color: '--cyan', bg: 'rgba(6,182,212,.1)', border: 'rgba(6,182,212,.2)' },
    ]
  }, [items])

  return { items, stats }
}
