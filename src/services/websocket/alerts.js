const SIMULATED_STREAM = [
  {
    id:'ws-bouregreg', kind:'flood', level:'critical', icon:'🌊', type:'CRUE SOUDAINE', loc:'Bouregreg',
    val:'ROUGE', unit:'', time:'Push temps réel', lat:34.015, lng:-6.83, color:'#3b82f6', mapLabel:'ROUGE', flash:true,
    detail:'Bouregreg\nAlerte simulée WebSocket\nActivation immédiate\n⚠️ Diffusion prioritaire',
    tips:['Évacuer les berges','Éviter les sous-sols','Suivre la Protection Civile'],
  },
  {
    id:'ws-rif', kind:'seismic', level:'watch', icon:'🔴', type:'MICRO-SÉISME', loc:'Rif central',
    val:'M 2.1', unit:'', time:'Push temps réel', lat:35.1, lng:-4.2, color:'#ef4444', mapLabel:'M2.1',
    detail:'Rif central\nSignal sismique détecté\n✅ Observation en cours',
    tips:['Rester attentif','Vérifier les bâtiments sensibles','Suivre les autorités'],
  },
  {
    id:'ws-casa-port', kind:'marine', level:'info', icon:'🌊', type:'HOULE CÔTIÈRE', loc:'Casablanca Port',
    val:'2.8', unit:'m', time:'Push temps réel', lat:33.6, lng:-7.63, color:'#3b82f6', mapLabel:'2.8m',
    detail:'Casablanca Port\nHoule observée en hausse\nSurveillance maritime active',
    tips:['Limiter l’approche des digues','Vigilance pêche côtière','Surveiller la mer agitée'],
  },
]

export class AlertService {
  constructor(url = 'wss://cns-maroc.ma/ws') {
    this.url = url
    this.listeners = []
    this.index = 0
    this.timer = setInterval(() => {
      const alert = { ...SIMULATED_STREAM[this.index % SIMULATED_STREAM.length] }
      this.index += 1
      this.listeners.forEach(fn => fn(alert))
    }, 18000)
  }

  onAlert(fn) {
    this.listeners.push(fn)
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== fn)
      if (this.listeners.length === 0 && this.timer) {
        clearInterval(this.timer)
        this.timer = null
      }
    }
  }
}
