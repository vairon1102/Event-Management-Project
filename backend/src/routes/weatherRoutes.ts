import { Router } from 'express';
import { WeatherController } from '../controllers/weatherController';

const router = Router();
const weatherController = new WeatherController();

// Get current weather
router.get('/current', (req, res) => weatherController.getCurrentWeather(req, res));

// Get forecast
router.get('/forecast', (req, res) => weatherController.getForecast(req, res));

// Check service status
router.get('/status', (req, res) => weatherController.getStatus(req, res));

export default router;

