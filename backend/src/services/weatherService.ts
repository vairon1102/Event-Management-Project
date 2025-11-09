import axios from 'axios';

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

interface Coordinates {
  latitude: number;
  longitude: number;
  label: string;
}

type ForecastEntry = NonNullable<WeatherData['forecast']>[number];

const weatherCodeMap: Record<number, { description: string; icon: string }> = {
  0: { description: 'Clear sky', icon: '01d' },
  1: { description: 'Mainly clear', icon: '02d' },
  2: { description: 'Partly cloudy', icon: '03d' },
  3: { description: 'Overcast', icon: '04d' },
  45: { description: 'Foggy', icon: '50d' },
  48: { description: 'Rime fog', icon: '50d' },
  51: { description: 'Light drizzle', icon: '09d' },
  53: { description: 'Drizzle', icon: '09d' },
  55: { description: 'Heavy drizzle', icon: '09d' },
  56: { description: 'Freezing drizzle', icon: '13d' },
  57: { description: 'Intense freezing drizzle', icon: '13d' },
  61: { description: 'Light rain', icon: '10d' },
  63: { description: 'Rain', icon: '10d' },
  65: { description: 'Heavy rain', icon: '10d' },
  66: { description: 'Freezing rain', icon: '13d' },
  67: { description: 'Heavy freezing rain', icon: '13d' },
  71: { description: 'Light snow', icon: '13d' },
  73: { description: 'Snow', icon: '13d' },
  75: { description: 'Heavy snow', icon: '13d' },
  77: { description: 'Snow grains', icon: '13d' },
  80: { description: 'Rain showers', icon: '09d' },
  81: { description: 'Heavy rain showers', icon: '09d' },
  82: { description: 'Violent rain showers', icon: '09d' },
  85: { description: 'Snow showers', icon: '13d' },
  86: { description: 'Heavy snow showers', icon: '13d' },
  95: { description: 'Thunderstorm', icon: '11d' },
  96: { description: 'Thunderstorm with hail', icon: '11d' },
  99: { description: 'Heavy thunderstorm with hail', icon: '11d' },
};

export class WeatherService {
  private apiKey: string;
  private baseUrl = 'https://api.openweathermap.org/data/2.5';

  constructor() {
    this.apiKey = process.env.OPENWEATHER_API_KEY || '';
    if (!this.apiKey) {
      console.warn('⚠️  OPENWEATHER_API_KEY not set. Falling back to Open-Meteo for weather data.');
    }
  }

  /**
   * Get current weather for a location
   */
  async getCurrentWeather(location: string): Promise<WeatherData | null> {
    if (this.apiKey) {
      return this.getOpenWeatherCurrent(location);
    }

    return this.getOpenMeteoWeather(location);
  }

  /**
   * Get 5-day weather forecast for a location
   */
  async getForecast(location: string, eventDate?: string): Promise<WeatherData | null> {
    if (this.apiKey) {
      return this.getOpenWeatherForecast(location, eventDate);
    }

    return this.getOpenMeteoWeather(location, eventDate);
  }

  /**
   * Check if weather service is available
   */
  isAvailable(): boolean {
    return true;
  }

  private async getOpenWeatherCurrent(location: string): Promise<WeatherData | null> {
    try {
      const response = await axios.get(`${this.baseUrl}/weather`, {
        params: {
          q: location,
          appid: this.apiKey,
          units: 'metric',
        },
      });

      const data = response.data;
      return {
        location: `${data.name}, ${data.sys.country}`,
        temperature: Math.round(data.main.temp),
        description: data.weather[0].description,
        humidity: data.main.humidity,
        windSpeed: Math.round(data.wind.speed * 3.6),
        icon: data.weather[0].icon,
      };
    } catch (error: any) {
      console.error('Error fetching weather:', error.response?.data || error.message);
      return null;
    }
  }

  private async getOpenWeatherForecast(location: string, eventDate?: string): Promise<WeatherData | null> {
    try {
      const response = await axios.get(`${this.baseUrl}/forecast`, {
        params: {
          q: location,
          appid: this.apiKey,
          units: 'metric',
        },
      });

      const data = response.data;
      
      const current = data.list[0];
      const forecast: WeatherData['forecast'] = [];

      const eventDateObj = eventDate ? new Date(eventDate) : null;
      const processedDays = new Set<string>();

      for (const item of data.list) {
        const itemDate = new Date(item.dt * 1000);
        const dayKey = itemDate.toDateString();

        if (eventDateObj && itemDate > eventDateObj) {
          continue;
        }

        if (!processedDays.has(dayKey) && processedDays.size < 5) {
          processedDays.add(dayKey);
          forecast.push({
            date: itemDate.toISOString(),
            temperature: Math.round(item.main.temp),
            description: item.weather[0].description,
            icon: item.weather[0].icon,
          });
        }

        if (processedDays.size >= 5) break;
      }

      return {
        location: `${data.city.name}, ${data.city.country}`,
        temperature: Math.round(current.main.temp),
        description: current.weather[0].description,
        humidity: current.main.humidity,
        windSpeed: Math.round(current.wind.speed * 3.6),
        icon: current.weather[0].icon,
        forecast,
      };
    } catch (error: any) {
      console.error('Error fetching forecast:', error.response?.data || error.message);
      return null;
    }
  }

  private getWeatherDescription(code: number) {
    return weatherCodeMap[code] || { description: 'Weather update', icon: '02d' };
  }

  private async geocodeLocation(location: string): Promise<Coordinates | null> {
    try {
      const response = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
        params: {
          name: location,
          count: 1,
          language: 'en',
          format: 'json',
        },
      });

      const place = response.data?.results?.[0];
      if (!place) {
        return null;
      }

      const labelParts = [place.name];
      if (place.admin1) labelParts.push(place.admin1);
      if (place.country_code) labelParts.push(place.country_code);

      return {
        latitude: place.latitude,
        longitude: place.longitude,
        label: labelParts.join(', '),
      };
    } catch (error: any) {
      console.error('Error geocoding location:', error.response?.data || error.message);
      return null;
    }
  }

  private async getOpenMeteoWeather(location: string, eventDate?: string): Promise<WeatherData | null> {
    const coordinates = await this.geocodeLocation(location);
    if (!coordinates) {
      return null;
    }

    try {
      const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
        params: {
          latitude: coordinates.latitude,
          longitude: coordinates.longitude,
          current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code',
          daily: 'temperature_2m_max,temperature_2m_min,weather_code',
          timezone: 'auto',
          forecast_days: 7,
        },
      });

      const data = response.data;
      if (!data.current || !data.daily) {
        return null;
      }

      const currentCode = this.getWeatherDescription(data.current.weather_code);

      let forecast: ForecastEntry[] = data.daily.time.map((dateStr: string, index: number) => {
        const dayCode = this.getWeatherDescription(data.daily.weather_code[index]);
        const avgTemp = Math.round(
          (data.daily.temperature_2m_max[index] + data.daily.temperature_2m_min[index]) / 2
        );

        return {
          date: new Date(dateStr).toISOString(),
          temperature: avgTemp,
          description: dayCode.description,
          icon: dayCode.icon,
        };
      });

      if (eventDate) {
        const eventTime = new Date(eventDate).getTime();
        forecast = forecast.filter(day => new Date(day.date).getTime() <= eventTime);
      }

      return {
        location: coordinates.label,
        temperature: Math.round(data.current.temperature_2m),
        description: currentCode.description,
        humidity: Math.round(data.current.relative_humidity_2m),
        windSpeed: Math.round(data.current.wind_speed_10m),
        icon: currentCode.icon,
        forecast: forecast.slice(0, 5),
      };
    } catch (error: any) {
      console.error('Error fetching Open-Meteo forecast:', error.response?.data || error.message);
      return null;
    }
  }
}

