import { Request, Response } from 'express';
import { WeatherService } from '../services/weatherService';

const weatherService = new WeatherService();

export class WeatherController {
  /**
   * GET /api/weather/current?location=Berlin
   * Get current weather for a location
   */
  async getCurrentWeather(req: Request, res: Response): Promise<void> {
    try {
      const { location } = req.query;

      if (!location || typeof location !== 'string') {
        res.status(400).json({ error: 'Location parameter is required' });
        return;
      }

      if (!weatherService.isAvailable()) {
        res.status(503).json({ 
          error: 'Weather service is not configured. Please set OPENWEATHER_API_KEY environment variable.' 
        });
        return;
      }

      const weather = await weatherService.getCurrentWeather(location);

      if (!weather) {
        res.status(404).json({ error: 'Weather data not found for this location' });
        return;
      }

      res.status(200).json(weather);
    } catch (error) {
      console.error('Error in getCurrentWeather:', error);
      res.status(500).json({ error: 'Failed to fetch weather data' });
    }
  }

  /**
   * GET /api/weather/forecast?location=Berlin&eventDate=2025-12-31T10:00:00Z
   * Get weather forecast for a location
   */
  async getForecast(req: Request, res: Response): Promise<void> {
    try {
      const { location, eventDate } = req.query;

      if (!location || typeof location !== 'string') {
        res.status(400).json({ error: 'Location parameter is required' });
        return;
      }

      if (!weatherService.isAvailable()) {
        res.status(503).json({ 
          error: 'Weather service is not configured. Please set OPENWEATHER_API_KEY environment variable.' 
        });
        return;
      }

      const forecast = await weatherService.getForecast(
        location,
        eventDate as string | undefined
      );

      if (!forecast) {
        res.status(404).json({ error: 'Weather forecast not found for this location' });
        return;
      }

      res.status(200).json(forecast);
    } catch (error) {
      console.error('Error in getForecast:', error);
      res.status(500).json({ error: 'Failed to fetch weather forecast' });
    }
  }

  /**
   * GET /api/weather/status
   * Check if weather service is available
   */
  async getStatus(req: Request, res: Response): Promise<void> {
    res.status(200).json({
      available: weatherService.isAvailable(),
      message: weatherService.isAvailable()
        ? 'Weather service is available'
        : 'Weather service is not configured. Set OPENWEATHER_API_KEY to enable.',
    });
  }
}

