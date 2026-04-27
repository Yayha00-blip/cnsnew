import './Ticker.css'

const SEP = () => <span className="t-sep">///</span>

export default function Ticker({ weather, seismic, nationalWeather = [], summary }) {
  const temp = weather?.current?.temperature_2m ?? '—'
  const wind = weather?.current?.wind_speed_10m ?? '—'
  const hottest = summary?.hottest?.city ?? '—'
  const windiest = summary?.windiest?.city ?? '—'
  const rainy = summary?.rainy?.city ?? '—'

  const items = [
    { color:'#22c55e', text:`MAROC LIVE · ${nationalWeather.length} VILLES SUIVIES` },
    { color:'#f97316', text:`TEMP RABAT · ${temp}°C` },
    { color:'#06b6d4', text:`VENT RABAT · ${wind} km/h` },
    { color:'#eab308', text:`PLUS CHAUD · ${hottest}` },
    { color:'#3b82f6', text:`PLUS VENTÉ · ${windiest}` },
    { color:'#3b82f6', text:`PLUIE MAX · ${rainy}` },
    { color:'#94a3b8', text:`SEISME · ${seismic?.features?.length ?? 0} événements` },
  ]

  const all = [...items, ...items]

  return (
    <div className="ticker-wrap">
      <div className="ticker-label">
        <span className="pulse-dot" style={{ background: '#ff6b6b' }} />
        LIVE
      </div>
      <div className="ticker-outer">
        <div className="ticker-inner">
          {all.map((it, i) => (
            <span key={i} className="ticker-item">
              <span style={{ color: it.color, fontSize: 7 }}>●</span>
              {it.text}
              {i < all.length - 1 && <SEP />}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}