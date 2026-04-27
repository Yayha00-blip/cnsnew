import { useEffect, useState } from 'react'
import './Header.css'

export default function Header() {
  const [time, setTime] = useState('')
  const [date, setDate] = useState('')

  useEffect(() => {
    const tick = () => {
      const now = new Date()
      const timeZone = 'Africa/Casablanca'
      setTime(now.toLocaleTimeString('fr-MA', { timeZone, hour12: false }))
      setDate(now.toLocaleDateString('fr-MA', {
        timeZone,
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }).toUpperCase())
    }

    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <header className="hdr">
      <div className="hdr-bar" />
      <div className="hdr-left">
        <div className="logo">
          <img src="/assets/logo.png" alt="Logo CNS Maroc" className="logo-img" />
        </div>
        <div className="brand">
          <h1>CENTRE NATIONAL DE SITUATION</h1>
          <p>PROTECTION CIVILE DU ROYAUME DU MAROC — DGPC / DRPC</p>
        </div>
      </div>

      <div className="hdr-center">
        <div className="live-badge">
          <span className="pulse-dot" style={{ background: '#ff6b6b' }} />
          FLUX ACTIF
        </div>
        <div className="sensor-badge">
          <span className="pulse-dot" style={{ background: '#22c55e', animationDelay: '.4s' }} />
          247 CAPTEURS ACTIFS
        </div>
      </div>

      <div className="hdr-right">
        <div className="clock-block">
          <div className="clock">{time}</div>
          <div className="date-str">{date}</div>
        </div>
      </div>
    </header>
  )
}
