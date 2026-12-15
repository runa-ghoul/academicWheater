import { useState } from 'react'

const icons = {
  temperature: '🌡️',
  feels: '🤗',
  humidity: '💧',
  wind: '💨',
  clear: '☀️',
  cloudy: '☁️',
  rain: '🌧️',
  storm: '⛈️',
  snow: '❄️',
  fog: '🌫️'
}

function weatherIcon(code) {
  if ([0, 1].includes(code)) return icons.clear
  if ([2, 3].includes(code)) return icons.cloudy
  if ([45, 48].includes(code)) return icons.fog
  if ([71, 73, 75, 77, 85, 86].includes(code)) return icons.snow
  if ([95, 96, 99].includes(code)) return icons.storm
  return icons.rain
}

export default function App() {
  const [query, setQuery] = useState('Recife')
  const [cities, setCities] = useState([])
  const [selected, setSelected] = useState(null)
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)

  async function searchCities(event) {
    event?.preventDefault()
    if (query.trim().length < 2) {
      setError('Digite pelo menos duas letras.')
      return
    }
    setError('')
    setWeather(null)
    setLoading(true)
    setSearched(false)
    try {
      const response = await fetch(`/api/cidades?cidade=${encodeURIComponent(query.trim())}`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.erro || 'Não foi possível pesquisar a cidade.')
      setCities(data.resultados || [])
      setSelected(null)
      setSearched(true)
      if (!data.resultados?.length) setError('Nenhuma cidade encontrada. Tente outro nome.')
      else if (data.resultados.length === 1) {
        setSelected(data.resultados[0])
        await loadWeather(data.resultados[0])
      }
    } catch (err) {
      setError(err.message || 'Erro de conexão com o servidor.')
    } finally {
      setLoading(false)
    }
  }

  async function loadWeather(city = selected) {
    if (!city) {
      setError('Selecione uma cidade antes de consultar.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams({
        cidade: city.nome,
        latitude: city.latitude,
        longitude: city.longitude,
        pais: city.pais,
        estado: city.estado || ''
      })
      const response = await fetch(`/api/clima?${params}`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.erro || 'Não foi possível carregar o clima.')
      setWeather(data)
    } catch (err) {
      setError(err.message || 'Erro ao consultar o clima.')
    } finally {
      setLoading(false)
    }
  }

  const formattedTime = weather?.horario
    ? new Date(weather.horario).toLocaleString('pt-BR', { dateStyle: 'full', timeStyle: 'short' })
    : ''

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-icon">☀</span> Academic<span>Weather</span></a>
        <span className="live-label"><i /> DADOS METEOROLÓGICOS</span>
      </header>

      <section className="hero">
        <div className="eyebrow">SEU CLIMA, EM TEMPO REAL</div>
        <h1>O tempo lá fora.<br /><span>Do seu jeito.</span></h1>
        <p>Pesquise uma cidade e descubra as condições climáticas atuais.</p>

        <form className="search-form" onSubmit={searchCities}>
          <span className="search-icon">⌕</span>
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Digite o nome de uma cidade..."
            aria-label="Nome da cidade"
          />
          <button type="submit" disabled={loading}>{loading ? 'Buscando...' : 'Pesquisar'} <span>→</span></button>
        </form>

        {cities.length > 1 && (
          <div className="city-picker">
            <label htmlFor="city-select">Encontramos algumas opções. Escolha uma:</label>
            <select id="city-select" value={selected ? String(selected.id) : ''}
              onChange={e => setSelected(cities.find(c => String(c.id) === e.target.value) || null)}>
              <option value="">Selecione a cidade</option>
              {cities.map((city, index) => (
                <option key={`${city.id}-${index}`} value={String(city.id)}>
                  {city.nome}{city.estado ? `, ${city.estado}` : ''} — {city.pais}
                </option>
              ))}
            </select>
            <button className="secondary-button" onClick={() => loadWeather()} disabled={!selected || loading}>
              Consultar esta cidade
            </button>
          </div>
        )}
        {error && <div className="error-message" role="alert">{error}</div>}
        {loading && <div className="loading-line"><span /> Consultando informações...</div>}
      </section>

      {weather ? (
        <section className="weather-section">
          <div className="section-heading">
            <div><div className="eyebrow">CONDIÇÕES ATUAIS</div>
              <h2>{weather.cidade}{weather.estado ? `, ${weather.estado}` : ''}</h2>
              <p>{weather.pais} · {weather.fuso}</p>
            </div>
            <div className="weather-condition"><span>{weatherIcon(weather.codigo_clima)}</span><strong>{weather.condicao}</strong></div>
          </div>

          <div className="main-weather-card">
            <div className="main-temp">
              <span className="sun-symbol">{weatherIcon(weather.codigo_clima)}</span>
              <div><strong>{weather.temperatura ?? '—'}°</strong><span>Temperatura atual</span></div>
            </div>
            <div className="main-card-note">Uma visão clara do clima para ajudar no seu dia.</div>
          </div>

          <div className="metrics-grid">
            <Metric icon={icons.feels} label="Sensação térmica" value={`${weather.sensacao_termica ?? '—'}°C`} />
            <Metric icon={icons.humidity} label="Umidade relativa" value={`${weather.umidade ?? '—'}%`} />
            <Metric icon={icons.wind} label="Velocidade do vento" value={`${weather.vento ?? '—'} ${weather.unidade_vento || 'km/h'}`} />
          </div>
          <div className="updated">◷ Dados referentes a {formattedTime}</div>
        </section>
      ) : (
        <section className="empty-state">
          <div className="empty-icon">🌤️</div>
          <h2>{searched ? 'Escolha uma cidade' : 'Vamos conferir o céu?'}</h2>
          <p>Os dados meteorológicos aparecerão aqui depois da consulta.</p>
        </section>
      )}

      <footer><span>ACADEMIC WEATHER</span><span>Desenvolvido para fins acadêmicos · Dados: Open-Meteo</span></footer>
    </main>
  )
}

function Metric({ icon, label, value }) {
  return <article className="metric-card"><div className="metric-icon">{icon}</div><div className="metric-label">{label}</div><div className="metric-value">{value}</div></article>
}
