import { useState, useEffect } from 'react';
import { weatherApi } from '../services/api';
import './WeatherWidget.css';

interface WeatherWidgetProps {
  location: string;
  eventDate?: string;
}

interface WeatherData {
  location: string;
  temperature: number;
  description: string;
  humidity: number;
  windSpeed: number;
  icon: string;
  forecast?: {
    date: string;
    temperature: number;
    description: string;
    icon: string;
  }[];
}

export default function WeatherWidget({ location, eventDate }: WeatherWidgetProps) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (location) {
      loadWeather();
    }
  }, [location, eventDate]);

  const loadWeather = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await weatherApi.getForecast(location, eventDate);
      setWeather(data);
    } catch (err: any) {
      if (err.message.includes('not configured') || err.message.includes('503')) {
        setError('Weather service not available');
      } else {
        setError(err.message || 'Failed to load weather');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="weather-widget">
        <div className="weather-loading">Loading weather...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="weather-widget">
        <div className="weather-error">
          <span>🌤️</span>
          <p>Weather data unavailable</p>
        </div>
      </div>
    );
  }

  if (!weather) {
    return null;
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="weather-widget">
      <div className="weather-header">
        <h3>🌤️ Weather Forecast</h3>
        <span className="weather-location">{weather.location}</span>
      </div>

      <div className="weather-current">
        <div className="weather-icon-temp">
          <img
            src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
            alt={weather.description}
            className="weather-icon"
          />
          <div className="weather-temp">
            <span className="temp-value">{weather.temperature}°C</span>
            <span className="temp-desc">{weather.description}</span>
          </div>
        </div>
        <div className="weather-details">
          <div className="weather-detail-item">
            <span className="detail-label">Humidity</span>
            <span className="detail-value">{weather.humidity}%</span>
          </div>
          <div className="weather-detail-item">
            <span className="detail-label">Wind</span>
            <span className="detail-value">{weather.windSpeed} km/h</span>
          </div>
        </div>
      </div>

      {weather.forecast && weather.forecast.length > 0 && (
        <div className="weather-forecast">
          <h4>5-Day Forecast</h4>
          <div className="forecast-list">
            {weather.forecast.map((day, index) => (
              <div key={index} className="forecast-item">
                <div className="forecast-date">{formatDate(day.date)}</div>
                <img
                  src={`https://openweathermap.org/img/wn/${day.icon}.png`}
                  alt={day.description}
                  className="forecast-icon"
                />
                <div className="forecast-temp">{day.temperature}°C</div>
                <div className="forecast-desc">{day.description}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

