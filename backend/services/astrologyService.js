const axios = require('axios');

class AstrologyService {
  constructor() {
    this.apiKey = process.env.ASTROLOGY_API_KEY;
    this.baseURL = 'https://json.astrologyapi.com/v1';
    
    // Demo için kullanılabilecek test verileri
    this.mockData = {
      planets: [
        { name: 'Sun', sign: 'Leo', degree: 15.23, speed: 0.95, isRetrograde: false },
        { name: 'Moon', sign: 'Pisces', degree: 8.45, speed: 12.18, isRetrograde: false },
        { name: 'Mercury', sign: 'Virgo', degree: 22.17, speed: -0.15, isRetrograde: true },
        { name: 'Venus', sign: 'Cancer', degree: 28.91, speed: 1.21, isRetrograde: false },
        { name: 'Mars', sign: 'Gemini', degree: 5.33, speed: 0.67, isRetrograde: false },
        { name: 'Jupiter', sign: 'Taurus', degree: 12.88, speed: -0.05, isRetrograde: true },
        { name: 'Saturn', sign: 'Pisces', degree: 19.44, speed: 0.08, isRetrograde: false },
        { name: 'Uranus', sign: 'Taurus', degree: 25.76, speed: 0.03, isRetrograde: false },
        { name: 'Neptune', sign: 'Pisces', degree: 29.12, speed: 0.02, isRetrograde: false },
        { name: 'Pluto', sign: 'Capricorn', degree: 1.55, speed: 0.01, isRetrograde: false }
      ]
    };
  }

  /**
   * Astroloji API'den gezegen pozisyonlarını al
   */
  async getPlanetPositions(date, latitude = 28.7041, longitude = 77.1025) {
    try {
      if (!this.apiKey) {
        console.log('Using mock astrology data (no API key provided)');
        return this.generateMockAstrologyData(date);
      }

      const requestData = {
        day: parseInt(date.split('-')[2]),
        month: parseInt(date.split('-')[1]),
        year: parseInt(date.split('-')[0]),
        hour: 12,
        min: 0,
        lat: latitude,
        lon: longitude,
        tzone: 5.5
      };

      const response = await axios.post(
        `${this.baseURL}/planets`,
        requestData,
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return this.parseAstrologyData(response.data);
    } catch (error) {
      console.error('Astrology API Error:', error.message);
      
      // API hatası durumunda mock data kullan
      return this.generateMockAstrologyData(date);
    }
  }

  /**
   * Mock astroloji verisi üret
   */
  generateMockAstrologyData(date) {
    const dateObj = new Date(date);
    const dayOfYear = Math.floor((dateObj - new Date(dateObj.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
    
    return this.mockData.planets.map(planet => {
      // Gerçekçi varyasyonlar ekle
      const variation = Math.sin(dayOfYear / 365 * 2 * Math.PI) * 2;
      const adjustedDegree = (planet.degree + variation) % 30;
      
      return {
        ...planet,
        degree: Math.round(adjustedDegree * 100) / 100,
        date: date,
        position: this.degreesToPosition(adjustedDegree, planet.sign)
      };
    });
  }

  /**
   * API cevabını parse et
   */
  parseAstrologyData(data) {
    if (!data || !data.planets) {
      throw new Error('Invalid astrology API response');
    }

    return data.planets.map(planet => ({
      name: planet.name,
      sign: planet.sign,
      degree: planet.degree,
      speed: planet.speed,
      isRetrograde: planet.speed < 0,
      position: this.degreesToPosition(planet.degree, planet.sign)
    }));
  }

  /**
   * Derece ve burç bilgisini pozisyon stringine çevir
   */
  degreesToPosition(degree, sign) {
    const degrees = Math.floor(degree);
    const minutes = Math.floor((degree - degrees) * 60);
    return `${degrees}°${minutes}' ${sign}`;
  }

  /**
   * Retrograde gezegenları filtrele
   */
  getRetrogradePlanets(planetData) {
    return planetData.filter(planet => planet.isRetrograde);
  }

  /**
   * Belirli bir gezegen için detaylı analiz
   */
  analyzePlanet(planetName, planetData) {
    const planet = planetData.find(p => 
      p.name.toLowerCase() === planetName.toLowerCase()
    );

    if (!planet) {
      throw new Error(`Planet ${planetName} not found`);
    }

    return {
      ...planet,
      analysis: {
        motionType: planet.isRetrograde ? 'Retrograde' : 'Direct',
        speedClassification: this.classifySpeed(planet.name, planet.speed),
        signRuler: this.getSignRuler(planet.sign),
        retrogradeFrequency: this.getRetrogradeFrequency(planet.name)
      }
    };
  }

  /**
   * Gezegen hızını sınıflandır
   */
  classifySpeed(planetName, speed) {
    const speedRanges = {
      'Mercury': { slow: 0.5, fast: 1.5 },
      'Venus': { slow: 0.5, fast: 1.2 },
      'Mars': { slow: 0.2, fast: 0.8 },
      'Jupiter': { slow: 0.05, fast: 0.2 },
      'Saturn': { slow: 0.02, fast: 0.1 },
      'Uranus': { slow: 0.01, fast: 0.05 },
      'Neptune': { slow: 0.005, fast: 0.025 },
      'Pluto': { slow: 0.002, fast: 0.01 }
    };

    const range = speedRanges[planetName];
    if (!range) return 'Normal';

    const absSpeed = Math.abs(speed);
    if (absSpeed < range.slow) return 'Slow';
    if (absSpeed > range.fast) return 'Fast';
    return 'Normal';
  }

  /**
   * Burç yöneticisini al
   */
  getSignRuler(sign) {
    const rulers = {
      'Aries': 'Mars',
      'Taurus': 'Venus',
      'Gemini': 'Mercury',
      'Cancer': 'Moon',
      'Leo': 'Sun',
      'Virgo': 'Mercury',
      'Libra': 'Venus',
      'Scorpio': 'Mars/Pluto',
      'Sagittarius': 'Jupiter',
      'Capricorn': 'Saturn',
      'Aquarius': 'Saturn/Uranus',
      'Pisces': 'Jupiter/Neptune'
    };

    return rulers[sign] || 'Unknown';
  }

  /**
   * Retrograde sıklığı bilgisi
   */
  getRetrogradeFrequency(planetName) {
    const frequencies = {
      'Mercury': '3-4 times per year, 3 weeks each',
      'Venus': 'Every 18 months, 40 days each',
      'Mars': 'Every 2 years, 2-3 months each',
      'Jupiter': 'Every 13 months, 4 months each',
      'Saturn': 'Every 12.5 months, 4.5 months each',
      'Uranus': 'Every year, 5 months each',
      'Neptune': 'Every year, 5 months each',
      'Pluto': 'Every year, 5-6 months each'
    };

    return frequencies[planetName] || 'Varies';
  }
}

module.exports = AstrologyService;
