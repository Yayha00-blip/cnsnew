import './StatusBar.css'

export default function StatusBar({ weather, seismic, nationalWeather = [] }) {
  const count = seismic?.features?.length ?? 0
  const updated = weather?.current?.time || 'synchro active'

  return (
    <footer className="status-bar">
      <span className="sb-item"><span className="status-dot" style={{ background:'var(--green)' }} />SYSTÈME OPÉRATIONNEL</span>
      <span className="sb-sep" />
      <span className="sb-item"><span className="status-dot" style={{ background:'var(--cyan)' }} />VILLES SUIVIES: {nationalWeather.length}</span>
      <span className="sb-sep" />
      <span className="sb-item"><span className="status-dot" style={{ background:'var(--yellow)' }} />SÉISMES: {count}</span>
      <span className="sb-sep" />
      <span className="sb-item">SOURCE: Open-Meteo · USGS · WebSocket CNS</span>
      <span className="sb-sep" />
      <span className="sb-item">MAJ: {String(updated).slice(0,19).replace('T',' ')}</span>
      <span style={{ marginLeft:'auto' }} className="sb-item">v3.1.0 — DGPC © {new Date().getFullYear()}</span>
    </footer>
  )
}