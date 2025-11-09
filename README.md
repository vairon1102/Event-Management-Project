# Event Management System for FWE WS2025/2026 by Nguyen Vu - 771579

A full-stack event management application built with Node.js, React, TypeScript, and PostgreSQL.

## 🚀 Features

- **Events Management**: Create, read, update, and delete events
- **Tags System**: Organize events with color-coded tags
- **Participants Management**: Manage participants and their event registrations
- **Search & Filter**: Find events by name, location, date range, and tags
- **Responsive UI**: Modern, user-friendly interface
- **RESTful API**: Well-structured backend API

## 🛠️ Tech Stack

### Backend
- Node.js with TypeScript
- Express.js
- PostgreSQL

### Frontend
- React with TypeScript
- React Router
- Vite

### DevOps
- Docker & Docker Compose

## 📋 Prerequisites

- Node.js (v22 or higher)
- npm or yarn
- Docker and Docker Compose

## 🚀 Quick Start

### Using Docker (Recommended)

1. Clone the repository:
```bash
git clone <your-repo-url>
cd fwe-ws-25-26-771579
```

2. Start all services:
```bash
docker-compose up --build
```

3. Access the application:
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3000
   - Health Check: http://localhost:3000/health

### Manual Setup

#### Database Setup

1. Start PostgreSQL database (using Docker):
```bash
docker-compose up -d db
```

Or use an existing PostgreSQL instance and update the `.env` file accordingly.

#### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=event_management
DB_USER=postgres
DB_PASSWORD=postgres
```

4. Initialize database schema:
```bash
npm run setup-db
```

5. Start the development server:
```bash
npm run dev
```

The server will automatically test the database connection and initialize the schema on startup.

#### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

## 📁 Project Structure

```
fwe-ws-25-26-771579/
├── backend/
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Request handlers
│   │   ├── middleware/     # Custom middleware
│   │   ├── models/         # Data models
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   └── index.ts        # Entry point
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── hooks/          # Custom hooks
│   │   ├── pages/          # Page components
│   │   ├── services/       # API service functions
│   │   ├── types/          # TypeScript types
│   │   ├── utils/          # Utility functions
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── package.json
│   └── vite.config.ts
├── docker-compose.yml
└── README.md
```

## 🧪 Testing

### Backend Tests

1. Navigate to backend directory:
```bash
cd backend
```

2. Run tests:
```bash
npm test
```

3. Run tests in watch mode:
```bash
npm run test:watch
```

4. Generate coverage report:
```bash
npm run test:coverage
```

### Frontend Tests

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Run tests:
```bash
npm test
```

3. Run tests with UI:
```bash
npm run test:ui
```

4. Generate coverage report:
```bash
npm run test:coverage
```

### Postman Collection

A complete Postman collection is included in `postman_collection.json` at the root of the project.

**To use:**
1. Import `postman_collection.json` into Postman
2. Set the `baseUrl` variable to `http://localhost:3000`
3. Start the backend server
4. Run the collection

The collection includes all API endpoints:
- Events CRUD operations
- Tags CRUD operations  
- Participants CRUD operations
- Search and filter endpoints
- Relationship management endpoints

## 📝 API Documentation

API documentation will be available at `/api/docs` once implemented.

## 🎨 Freestyle Feature: Weather Integration

The application includes a **Weather Integration** feature using the OpenWeatherMap API. This feature provides real-time weather information and forecasts for event locations, helping users plan their events more effectively.

### Features

- **Current Weather Display**: Shows current temperature, conditions, humidity, and wind speed for event locations
- **5-Day Forecast**: Displays weather forecast leading up to the event date
- **Event-Specific Forecast**: When viewing an event detail page, the forecast is filtered to show weather up to the event date
- **Responsive Weather Widget**: Beautiful, gradient-styled widget integrated into event detail pages

### API Used

**OpenWeatherMap API**
- API Documentation: https://openweathermap.org/api
- Endpoint: `https://api.openweathermap.org/data/2.5`
- Used for: Current weather and 5-day forecast

### Setup Instructions

1. **Get API Key**:
   - Sign up for a free account at https://openweathermap.org/api
   - Navigate to API keys section
   - Generate a new API key (free tier includes 60 calls/minute)

2. **Configure Backend**:
   - Add the API key to your `.env` file in the backend directory:
     ```
     OPENWEATHER_API_KEY=your_api_key_here
     ```
   - Restart the backend server

3. **Usage**:
   - When viewing an event detail page, if the event has a location set, the weather widget will automatically appear
   - The widget shows current weather and a 5-day forecast for that location
   - Weather data updates automatically when the page is loaded

### Integration Details

**Backend Integration**:
- Service: `backend/src/services/weatherService.ts`
- Controller: `backend/src/controllers/weatherController.ts`
- Routes: `/api/weather/current`, `/api/weather/forecast`, `/api/weather/status`

**Frontend Integration**:
- Component: `frontend/src/components/WeatherWidget.tsx`
- Integrated into: Event Detail page
- API Service: `frontend/src/services/api.ts` (weatherApi)

### Functional Value

This feature enhances the event management system by:
1. **Planning Assistance**: Helps organizers decide if outdoor events are feasible based on weather conditions
2. **Attendee Information**: Provides attendees with weather information they need for event preparation
3. **Risk Mitigation**: Early weather forecasts help identify potential issues before events
4. **User Experience**: Adds practical, real-world context to event information

### API Endpoints

- `GET /api/weather/current?location={city}` - Get current weather
- `GET /api/weather/forecast?location={city}&eventDate={iso_date}` - Get forecast (optional event date filter)
- `GET /api/weather/status` - Check if weather service is configured

## 📄 License

ISC

## 👥 Contributors

- Nguyen Vu -771579
