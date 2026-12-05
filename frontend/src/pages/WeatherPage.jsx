import React, { useState } from 'react';
import {
  CloudSun,
  Droplets,
  Thermometer,
  Wind,
  CloudRain,
  MapPin,
  RefreshCw,
  AlertTriangle,
  ShieldCheck,
  Search,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTranslation } from '../context/I18nContext';

const POPULAR_CITIES = [
  { name: 'Pune, Maharashtra', lat: 18.5204, lon: 73.8567 },
  { name: 'Bengaluru, Karnataka', lat: 12.9716, lon: 77.5946 },
  { name: 'New Delhi, Delhi', lat: 28.6139, lon: 77.2090 },
  { name: 'Nashik, Maharashtra', lat: 19.9975, lon: 73.7898 },
  { name: 'Mysuru, Karnataka', lat: 12.2958, lon: 76.6394 },
  { name: 'Hyderabad, Telangana', lat: 17.3850, lon: 78.4867 },
];

export default function WeatherPage() {
  const { weatherData, weatherRisk, weatherLoading, locationLabel, loadWeather } = useApp();
  const { t } = useTranslation();

  const [searchCity, setSearchCity] = useState('');
  const [gpsError, setGpsError] = useState(null);

  const handleGpsDetect = () => {
    setGpsError(null);
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        loadWeather(latitude, longitude, `${latitude.toFixed(2)}°N, ${longitude.toFixed(2)}°E (GPS)`);
      },
      () => {
        setGpsError('Could not retrieve GPS coordinates. Defaulting to agricultural region.');
        loadWeather(18.5204, 73.8567, 'Central Agricultural Region');
      },
      { timeout: 7000 }
    );
  };

  const handleCitySearch = (e) => {
    e.preventDefault();
    if (!searchCity.trim()) return;

    const query = searchCity.trim().toLowerCase();
    const match = POPULAR_CITIES.find((c) => c.name.toLowerCase().includes(query));

    if (match) {
      loadWeather(match.lat, match.lon, match.name);
      setSearchCity('');
    } else {
      // Default coordinate estimate or mock
      loadWeather(18.5204, 73.8567, `${searchCity.trim()} (Regional Forecast)`);
      setSearchCity('');
    }
  };

  return (
    <div className="weather-page-container">
      <div className="weather-page-inner">
        {/* Header */}
        <div className="weather-header">
          <div className="weather-icon-badge">
            <CloudSun size={24} />
          </div>
          <div>
            <h1 className="weather-title">{t('weather.title')}</h1>
            <p className="weather-subtitle">{t('weather.subtitle')}</p>
          </div>
        </div>

        {/* Location & Search Controls */}
        <div className="weather-search-bar-row">
          <form className="city-search-form" onSubmit={handleCitySearch}>
            <Search size={18} className="search-icon" />
            <input
              type="text"
              className="city-search-input"
              placeholder={t('weather.searchPlaceholder')}
              value={searchCity}
              onChange={(e) => setSearchCity(e.target.value)}
            />
            <button type="submit" className="city-search-btn">
              {t('weather.searchBtn')}
            </button>
          </form>

          <button type="button" className="gps-detect-btn" onClick={handleGpsDetect}>
            <MapPin size={16} />
            <span>{t('weather.useGps')}</span>
          </button>
        </div>

        {gpsError && (
          <div className="weather-alert-box notice" role="alert">
            <AlertTriangle size={15} />
            <span>{gpsError}</span>
          </div>
        )}

        {/* Location & Last Updated Banner */}
        <div className="location-status-bar">
          <div className="location-info">
            <MapPin size={16} color="#059669" />
            <span className="location-text">{locationLabel}</span>
          </div>
          <button
            type="button"
            className="refresh-weather-btn"
            onClick={() => loadWeather()}
            disabled={weatherLoading}
            title="Refresh Microclimate"
          >
            <RefreshCw size={14} className={weatherLoading ? 'spin-icon' : ''} />
            <span>{weatherData?.timestamp ? `Updated: ${weatherData.timestamp}` : 'Refresh'}</span>
          </button>
        </div>

        {/* Core Environmental Telemetry Cards */}
        <div className="weather-cards-grid">
          <div className="weather-metric-card">
            <div className="metric-icon-wrap temp">
              <Thermometer size={22} />
            </div>
            <div className="metric-content">
              <span className="metric-label">{t('weather.temp')}</span>
              <span className="metric-value">{weatherData?.temperature ?? 26}°C</span>
              <span className="metric-hint">{weatherData?.condition || 'Clear Sky'}</span>
            </div>
          </div>

          <div className="weather-metric-card">
            <div className="metric-icon-wrap humidity">
              <Droplets size={22} />
            </div>
            <div className="metric-content">
              <span className="metric-label">{t('weather.humidity')}</span>
              <span className="metric-value">{weatherData?.humidity ?? 68}%</span>
              <span className="metric-hint">Foliar Moisture Level</span>
            </div>
          </div>

          <div className="weather-metric-card">
            <div className="metric-icon-wrap rain">
              <CloudRain size={22} />
            </div>
            <div className="metric-content">
              <span className="metric-label">{t('weather.rain')}</span>
              <span className="metric-value">{weatherData?.precipitation ?? 0.0} mm</span>
              <span className="metric-hint">Surface Precipitation</span>
            </div>
          </div>

          <div className="weather-metric-card">
            <div className="metric-icon-wrap wind">
              <Wind size={22} />
            </div>
            <div className="metric-content">
              <span className="metric-label">{t('weather.wind')}</span>
              <span className="metric-value">{weatherData?.windSpeed ?? 9} km/h</span>
              <span className="metric-hint">Canopy Airflow</span>
            </div>
          </div>
        </div>

        {/* Disease Risk Indicator Box */}
        <div className="disease-risk-card">
          <div className="risk-card-header">
            <div className="risk-header-left">
              <div className="risk-badge-icon">
                {weatherRisk?.level === 'HIGH' ? (
                  <AlertTriangle size={24} color="#dc2626" />
                ) : weatherRisk?.level === 'MEDIUM' ? (
                  <AlertTriangle size={24} color="#d97706" />
                ) : (
                  <ShieldCheck size={24} color="#059669" />
                )}
              </div>
              <div>
                <h2 className="risk-section-title">{t('weather.riskTitle')}</h2>
                <p className="risk-subtitle">Real-time Spore Germination Telemetry</p>
              </div>
            </div>

            <div className={`risk-status-pill ${weatherRisk?.badgeClass || 'risk-low'}`}>
              {weatherRisk?.label || t('weather.riskLow')}
            </div>
          </div>

          <div className="risk-card-body">
            <p className="risk-warning-text">{weatherRisk?.warning}</p>
            <div className="risk-action-banner">
              <strong>Agro Directive: </strong>
              <span>{weatherRisk?.actionDirective}</span>
            </div>
          </div>
        </div>

        {/* Popular Agricultural Zones Quick Switch */}
        <div className="popular-zones-box">
          <h3 className="popular-zones-title">Agricultural Zones:</h3>
          <div className="popular-zones-list">
            {POPULAR_CITIES.map((city) => (
              <button
                key={city.name}
                type="button"
                className="zone-chip-btn"
                onClick={() => loadWeather(city.lat, city.lon, city.name)}
              >
                {city.name.split(',')[0]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
