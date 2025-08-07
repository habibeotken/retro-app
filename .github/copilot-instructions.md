<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# Retro Planet Tracker - Copilot Instructions

This is a full-stack retro planet tracking application that integrates with NASA JPL Horizons API and Astrology APIs to track planetary retrograde movements.

## Project Structure
- `backend/`: Node.js/Express API server
- `frontend/`: React web application  
- `docker-compose.yml`: Production deployment
- `docker-compose.dev.yml`: Development environment

## Backend Architecture
- **Framework**: Express.js with modern middleware (helmet, cors, compression)
- **APIs**: 
  - NASA JPL Horizons API for astronomical data
  - Astrology API for astrological positions
- **Services**: 
  - `HorizonsService`: NASA API integration and retrograde analysis
  - `AstrologyService`: Astrology API integration with mock data fallback
- **Routes**: RESTful API with `/api/planets` and `/api/retro` endpoints

## Frontend Architecture  
- **Framework**: React with Material-UI (MUI) design system
- **Routing**: React Router for navigation
- **Services**: Axios-based API service layer with error handling
- **Theme**: Dark theme with custom color palette
- **Pages**: HomePage, PlanetsPage, RetroPage, CalendarPage

## Key Features
- Real-time planetary position tracking
- Retrograde motion detection and analysis
- Historical retrograde data
- Future retrograde forecasting
- Interactive calendar view
- Responsive design with mobile support

## API Integration Guidelines
- Use try-catch blocks for all API calls
- Implement loading states and error handling
- Provide mock data fallbacks for development
- Use environment variables for API keys
- Add request/response logging

## UI/UX Guidelines  
- Follow Material Design principles
- Use consistent spacing and typography
- Implement proper loading states
- Show user-friendly error messages
- Support both desktop and mobile layouts
- Use semantic colors (error for retrograde, success for direct motion)

## Data Sources
- NASA JPL Horizons: Official astronomical ephemeris data
- Astrology APIs: Astrological position calculations
- All data should be properly attributed and cached when possible

## Development Practices
- Use async/await for all asynchronous operations
- Implement proper error boundaries in React
- Add health checks for all services
- Use TypeScript-style JSDoc comments
- Follow RESTful API conventions
- Implement proper CORS and security headers
