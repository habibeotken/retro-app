import axios from 'axios';

// API Base URL - backend server
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Axios instance with default configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for loading states
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Planet Services
export const planetService = {
  // Get all planets data for a specific date
  getAllPlanets: async (date = null, latitude = null, longitude = null) => {
    try {
      const params = {};
      if (date) params.date = date;
      if (latitude) params.lat = latitude;
      if (longitude) params.lon = longitude;

      const response = await api.get('/planets', { params });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch planets data: ${error.message}`);
    }
  },

  // Get specific planet analysis
  getPlanetAnalysis: async (planetName, date = null, latitude = null, longitude = null) => {
    try {
      const params = {};
      if (date) params.date = date;
      if (latitude) params.lat = latitude;
      if (longitude) params.lon = longitude;

      const response = await api.get(`/planets/${planetName}`, { params });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch ${planetName} analysis: ${error.message}`);
    }
  },

  // Get planet ephemeris data from NASA Horizons
  getPlanetEphemeris: async (planetName, startDate, endDate, step = '1d') => {
    try {
      const params = { startDate, endDate, step };
      const response = await api.get(`/planets/${planetName}/ephemeris`, { params });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch ${planetName} ephemeris: ${error.message}`);
    }
  },

  // Bulk analysis for multiple planets
  getBulkAnalysis: async (planets, startDate, endDate, step = '1d') => {
    try {
      const requestData = { planets, startDate, endDate, step };
      const response = await api.post('/planets/bulk-analysis', requestData);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch bulk analysis: ${error.message}`);
    }
  },
};

// Retrograde Services
export const retroService = {
  // Get currently retrograde planets
  getCurrentRetrograde: async (date = null, latitude = null, longitude = null) => {
    try {
      const params = {};
      if (date) params.date = date;
      if (latitude) params.lat = latitude;
      if (longitude) params.lon = longitude;

      const response = await api.get('/retro/current', { params });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch current retrograde data: ${error.message}`);
    }
  },

  // Get retrograde forecast
  getForecast: async (startDate = null, days = 90, planets = null) => {
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (days) params.days = days;
      if (planets) params.planets = planets.join(',');

      const response = await api.get('/retro/forecast', { params });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch retrograde forecast: ${error.message}`);
    }
  },

  // Get retrograde history
  getHistory: async (endDate = null, days = 365, planets = null) => {
    try {
      const params = {};
      if (endDate) params.endDate = endDate;
      if (days) params.days = days;
      if (planets) params.planets = planets.join(',');

      const response = await api.get('/retro/history', { params });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch retrograde history: ${error.message}`);
    }
  },

  // Get retrograde calendar
  getCalendar: async (year = null, planets = null) => {
    try {
      const params = {};
      if (year) params.year = year;
      if (planets) params.planets = planets.join(',');

      const response = await api.get('/retro/calendar', { params });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch retrograde calendar: ${error.message}`);
    }
  },
};

// Utility functions
export const utils = {
  // Format date for API calls
  formatDate: (date) => {
    if (!date) return new Date().toISOString().split('T')[0];
    if (date instanceof Date) return date.toISOString().split('T')[0];
    return date;
  },

  // Get user's geolocation
  getUserLocation: () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          console.warn('Geolocation error:', error.message);
          // Default to Istanbul coordinates
          resolve({
            latitude: 41.0082,
            longitude: 28.9784,
          });
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 600000, // 10 minutes
        }
      );
    });
  },

  // Health check
  healthCheck: async () => {
    try {
      const response = await api.get('/health');
      return response.data;
    } catch (error) {
      throw new Error(`Backend health check failed: ${error.message}`);
    }
  },
};

// Fortune Services
export const fortuneService = {
  // Get daily fortune
  getDailyFortune: async (date = null, birthDate = null) => {
    try {
      const params = {};
      if (date) params.date = date;
      if (birthDate) params.birthDate = birthDate;

      const response = await api.get('/fortune/daily', { params });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch daily fortune: ${error.message}`);
    }
  },

  // Get monthly fortune
  getMonthlyFortune: async (month = null, year = null, birthDate = null) => {
    try {
      const params = {};
      if (month) params.month = month;
      if (year) params.year = year;
      if (birthDate) params.birthDate = birthDate;

      const response = await api.get('/fortune/monthly', { params });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch monthly fortune: ${error.message}`);
    }
  },

  // Get retrograde-based fortune reading
  getRetrogradeReading: async (birthDate = null) => {
    try {
      const params = {};
      if (birthDate) params.birthDate = birthDate;

      const response = await api.get('/fortune/retrograde', { params });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch retrograde reading: ${error.message}`);
    }
  },

  // Get zodiac sign
  getZodiacSign: async (birthDate) => {
    try {
      const params = { birthDate };
      const response = await api.get('/fortune/zodiac', { params });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch zodiac sign: ${error.message}`);
    }
  },

  // Get personalized fortune
  getPersonalizedFortune: async (birthDate, type = 'daily') => {
    try {
      const params = { birthDate, type };
      const response = await api.get('/fortune/personalized', { params });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch personalized fortune: ${error.message}`);
    }
  },

  // Get compatibility between two zodiac signs
  getCompatibility: async (sign1, sign2) => {
    try {
      const params = { sign1, sign2 };
      const response = await api.get('/fortune/compatibility', { params });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch compatibility: ${error.message}`);
    }
  },
};

// Error handler wrapper
export const withErrorHandling = (fn) => {
  return async (...args) => {
    try {
      return await fn(...args);
    } catch (error) {
      console.error('Service Error:', error);
      throw error;
    }
  };
};

export default {
  planetService,
  retroService,
  fortuneService,
  utils,
  withErrorHandling,
};
