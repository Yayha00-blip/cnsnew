import './MetricsPanel.css'

function Metric({ label, value, unit, sub, pct, color }) {
  return (
    <div className="metric-card">
      <div className="m-label">{label}</div>
      <div className="m-row">
        <span className="m-val" style={{ color }}>{value}</span>
        <span className="m-unit">{unit}</span>
      </div>
      {sub && <div className="m-sub">{sub}</div>}
      {pct != null && <div className="metric-bar"><div className="metric-fill" style={{ width: `${pct}%`, background: color }} /></div>}
    </div>
  )
}

export default function MetricsPanel({ weather, seismic, nationalWeather = [], summary }) {
  const temp = weather?.current?.temperature_2m ?? '—'
  const wind = weather?.current?.wind_speed_10m ?? '—'
  const rain = weather?.current?.precipitation ?? '—'
  const humidity = weather?.current?.relative_humidity_2m ?? 67

  const hourly = nationalWeather[0]?.hourly || {}
  const hours = (hourly.time || []).slice(0, 6)
  const temps = (hourly.temperature_2m || []).slice(0, 6)

  const metrics = [
    { label:'Villes suivies', value: nationalWeather.length, unit:'stations', sub:'Suivi Open-Meteo national', pct: Math.min(100, nationalWeather.length * 10), color:'var(--green)' },
    { label:'Température Rabat', value: temp !== '—' ? Number(temp).toFixed(1) : '—', unit:'°C', sub:'Mesure courante', pct: Math.min(100, Number(temp || 0) * 2), color:'var(--orange)' },
    { label:'Vent Rabat', value: Math.round(Number(wind || 0)), unit:'km/h', sub:'Instantané météo', pct: Math.min(100, Number(wind || 0)), color:'var(--cyan)' },
    { label:'Précipitations', value: Number(rain || 0).toFixed(1), unit:'mm', sub:'Observation courante', pct: Math.min(100, Number(rain || 0) * 10), color:'var(--blue)' },
    { label:'Humidité relative', value: Math.round(Number(humidity || 0)), unit:'%', sub:'Niveau actuel', pct: Number(humidity || 0), color:'var(--purple)' },
    { label:'Séismes 24h', value: seismic?.features?.length ?? 0, unit:'événements', sub:'Flux USGS', pct: Math.min(100, (seismic?.features?.length ?? 0) * 3), color:'var(--red2)' },
  ]

  return (
    <aside className="metrics-panel">
      <div className="section-hdr">
        <span className="label">📡 Données Temps Réel</span>
        <span className="pulse-dot" style={{ background:'var(--green)' }} />
      </div>

      {metrics.map(m => <Metric key={m.label} {...m} />)}

      <div className="section-hdr">
        <span className="label">🗺️ 24h Maroc</span>
      </div>
      <div className="prec-card">
        <div className="prec-title" style={{ color:'var(--cyan)' }}>Résumé national</div>
        <div className="prec-item"><span className="prec-dot" style={{ background:'var(--cyan)' }} />Ville la plus chaude: {summary?.hottest?.city ?? '—'}</div>
        <div className="prec-item"><span className="prec-dot" style={{ background:'var(--yellow)' }} />Ville la plus venteuse: {summary?.windiest?.city ?? '—'}</div>
        <div className="prec-item"><span className="prec-dot" style={{ background:'var(--blue)' }} />Ville la plus pluvieuse: {summary?.rainy?.city ?? '—'}</div>
        <div className="prec-item"><span className="prec-dot" style={{ background:'var(--green)' }} />Température moyenne: {summary ? summary.avgTemp.toFixed(1) : '—'}°C</div>
      </div>

      <div className="section-hdr">
        <span className="label">🕒 Prochaines heures</span>
      </div>
      <div className="prec-card">
        {(hours.length ? hours : ['—','—','—','—','—','—']).map((h, i) => (
          <div key={i} className="prec-item">
            <span className="prec-dot" style={{ background:'var(--orange)' }} />
            {typeof h === 'string' ? h.slice(11,16) : '—'} · {temps[i] != null ? `${Number(temps[i]).toFixed(1)}°C` : '—'}
          </div>
        ))}
      </div>

      <div className="section-hdr">
        <span className="label">📞 Numéros d'Urgence</span>
      </div>
      <div className="emergency-grid">
        {[
          { num:'15', label:'SAMU', color:'var(--red2)', bg:'rgba(239,68,68,.1)', border:'rgba(239,68,68,.25)' },
          { num:'177', label:'PROTECTION CIVILE', color:'var(--orange)', bg:'rgba(249,115,22,.1)', border:'rgba(249,115,22,.25)' },
          { num:'19', label:'POLICE', color:'var(--blue)', bg:'rgba(59,130,246,.1)', border:'rgba(59,130,246,.25)' },
          { num:'150', label:'GENDARMERIE', color:'var(--green)', bg:'rgba(34,197,94,.1)', border:'rgba(34,197,94,.25)' },
        ].map(e => (
          <div key={e.num} className="emer-cell" style={{ background: e.bg, border:`1px solid ${e.border}` }}>
            <div className="emer-num" style={{ color: e.color }}>{e.num}</div>
            <div className="emer-lbl">{e.label}</div>
          </div>
        ))}
      </div>
    </aside>
  )
}