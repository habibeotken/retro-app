const axios = require('axios');
const moment = require('moment');

class HorizonsService {
  constructor() {
    this.baseURL = 'https://ssd.jpl.nasa.gov/api/horizons.api';
    this.planetCodes = {
      mercury: '199',
      venus: '299',
      mars: '499',
      jupiter: '599',
      saturn: '699',
      uranus: '799',
      neptune: '899',
      pluto: '999'
    };
  }

  /**
   * NASA JPL Horizons API'den gezegen verilerini al
   * @param {string} planet - Gezegen adı
   * @param {string} startDate - Başlangıç tarihi (YYYY-MM-DD)
   * @param {string} endDate - Bitiş tarihi (YYYY-MM-DD)
   * @param {string} step - Zaman adımı (örn: '1d' = 1 gün)
   */
  async getPlanetEphemeris(planet, startDate, endDate, step = '1d') {
    try {
      const planetCode = this.planetCodes[planet.toLowerCase()];
      if (!planetCode) {
        throw new Error(`Unsupported planet: ${planet}`);
      }

      const params = {
        format: 'json',
        COMMAND: planetCode,
        OBJ_DATA: 'YES',
        MAKE_EPHEM: 'YES',
        EPHEM_TYPE: 'OBSERVER',
        CENTER: '500@399', // Dünya merkezi
        START_TIME: startDate,
        STOP_TIME: endDate,
        STEP_SIZE: step,
        QUANTITIES: '1,20', // Astrometric RA&DEC ve app. RA&DEC
        CSV_FORMAT: 'YES'
      };

      const response = await axios.get(this.baseURL, { params });
      
      if (response.data && response.data.result) {
        return this.parseHorizonsData(response.data.result, planet);
      }
      
      throw new Error('Invalid response from JPL Horizons');
    } catch (error) {
      console.error('Horizons API Error:', error.message);
      throw error;
    }
  }

  /**
   * Horizons API cevabını parse et
   */
  parseHorizonsData(data, planet) {
    try {
      // CSV verilerini parse et
      const lines = data.split('\n');
      const dataStartIndex = lines.findIndex(line => line.includes('$$SOE'));
      const dataEndIndex = lines.findIndex(line => line.includes('$$EOE'));
      
      if (dataStartIndex === -1 || dataEndIndex === -1) {
        throw new Error('Could not find data boundaries in Horizons response');
      }

      const dataLines = lines.slice(dataStartIndex + 1, dataEndIndex);
      const parsedData = [];

      for (const line of dataLines) {
        if (line.trim() && !line.includes('$$')) {
          const columns = line.split(',').map(col => col.trim());
          if (columns.length >= 3) {
            parsedData.push({
              date: columns[0],
              ra: parseFloat(columns[1]) || 0,
              dec: parseFloat(columns[2]) || 0,
              planet: planet
            });
          }
        }
      }

      return parsedData;
    } catch (error) {
      console.error('Data parsing error:', error.message);
      throw error;
    }
  }

  /**
   * Retrograde hareket analizi
   */
  analyzeRetrogradMotion(ephemerisData) {
    if (!ephemerisData || ephemerisData.length < 2) {
      return { isRetrograde: false, retrogradePeroids: [] };
    }

    const retrogradeAnalysis = [];
    let currentRetrogradePeriod = null;

    for (let i = 1; i < ephemerisData.length; i++) {
      const current = ephemerisData[i];
      const previous = ephemerisData[i - 1];
      
      // RA değerindeki değişimi kontrol et (retrograde motion)
      const raDifference = current.ra - previous.ra;
      const isRetrogradingNow = raDifference < 0;

      if (isRetrogradingNow && !currentRetrogradePeriod) {
        // Retrograde period başlıyor
        currentRetrogradePeriod = {
          startDate: previous.date,
          startRA: previous.ra,
          planet: current.planet
        };
      } else if (!isRetrogradingNow && currentRetrogradePeriod) {
        // Retrograde period bitiyor
        currentRetrogradePeriod.endDate = previous.date;
        currentRetrogradePeriod.endRA = previous.ra;
        currentRetrogradePeriod.duration = moment(currentRetrogradePeriod.endDate).diff(
          moment(currentRetrogradePeriod.startDate), 'days'
        );
        retrogradeAnalysis.push(currentRetrogradePeriod);
        currentRetrogradePeriod = null;
      }

      // Mevcut nokta için retrograde durumunu ekle
      ephemerisData[i].isRetrograde = isRetrogradingNow;
      ephemerisData[i].raDifference = raDifference;
    }

    // Açık retrograde period varsa kapat
    if (currentRetrogradePeriod) {
      const lastData = ephemerisData[ephemerisData.length - 1];
      currentRetrogradePeriod.endDate = lastData.date;
      currentRetrogradePeriod.endRA = lastData.ra;
      currentRetrogradePeriod.duration = moment(currentRetrogradePeriod.endDate).diff(
        moment(currentRetrogradePeriod.startDate), 'days'
      );
      retrogradeAnalysis.push(currentRetrogradePeriod);
    }

    const isCurrentlyRetrograde = ephemerisData[ephemerisData.length - 1]?.isRetrograde || false;

    return {
      isRetrograde: isCurrentlyRetrograde,
      retrogradePeroids: retrogradeAnalysis,
      ephemerisData: ephemerisData
    };
  }

  /**
   * Çoklu gezegen retrograde analizi
   */
  async getMultiplePlanetsRetrograde(planets, startDate, endDate, step = '1d') {
    try {
      const results = {};
      
      for (const planet of planets) {
        console.log(`Fetching data for ${planet}...`);
        const ephemeris = await this.getPlanetEphemeris(planet, startDate, endDate, step);
        results[planet] = this.analyzeRetrogradMotion(ephemeris);
        
        // API rate limiting için kısa bekleme
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      return results;
    } catch (error) {
      console.error('Multiple planets analysis error:', error.message);
      throw error;
    }
  }

  /**
   * Şu anki retrograd durumlarını al
   */
  async getCurrentRetrogrades() {
    try {
      const today = moment().format('YYYY-MM-DD');
      const oneMonthLater = moment().add(1, 'month').format('YYYY-MM-DD');
      
      const planets = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
      const results = [];

      for (const planet of planets) {
        try {
          // Basit mock data kullanacağız - gerçek uygulamada API'den alınır
          const mockData = this.getMockRetrogradeData(planet);
          results.push({
            name: planet.charAt(0).toUpperCase() + planet.slice(1),
            isRetrograde: mockData.isRetrograde,
            startDate: mockData.startDate,
            endDate: mockData.endDate,
            lastUpdate: today
          });
        } catch (planetError) {
          console.warn(`Error getting data for ${planet}:`, planetError.message);
          // Hata durumunda mock data kullan
          results.push({
            name: planet.charAt(0).toUpperCase() + planet.slice(1),
            isRetrograde: Math.random() > 0.7, // %30 şans ile retrograd
            startDate: today,
            endDate: oneMonthLater,
            lastUpdate: today
          });
        }
      }

      return results;
    } catch (error) {
      console.error('getCurrentRetrogrades error:', error.message);
      // Hata durumunda mock data döndür
      return this.getMockCurrentRetrogrades();
    }
  }

  /**
   * Mock retrograd data - test için
   */
  getMockRetrogradeData(planet) {
    const mockRetrogrades = {
      mercury: { isRetrograde: true, startDate: '2025-08-01', endDate: '2025-08-25' },
      venus: { isRetrograde: false, startDate: null, endDate: null },
      mars: { isRetrograde: false, startDate: null, endDate: null },
      jupiter: { isRetrograde: true, startDate: '2025-07-15', endDate: '2025-11-20' },
      saturn: { isRetrograde: true, startDate: '2025-06-20', endDate: '2025-11-05' },
      uranus: { isRetrograde: false, startDate: null, endDate: null },
      neptune: { isRetrograde: true, startDate: '2025-06-30', endDate: '2025-12-06' },
      pluto: { isRetrograde: true, startDate: '2025-05-01', endDate: '2025-10-15' }
    };
    
    return mockRetrogrades[planet] || { isRetrograde: false, startDate: null, endDate: null };
  }

  /**
   * Mock current retrogrades
   */
  getMockCurrentRetrogrades() {
    const today = moment().format('YYYY-MM-DD');
    
    return [
      { name: 'Mercury', isRetrograde: true, startDate: '2025-08-01', endDate: '2025-08-25', lastUpdate: today },
      { name: 'Venus', isRetrograde: false, startDate: null, endDate: null, lastUpdate: today },
      { name: 'Mars', isRetrograde: false, startDate: null, endDate: null, lastUpdate: today },
      { name: 'Jupiter', isRetrograde: true, startDate: '2025-07-15', endDate: '2025-11-20', lastUpdate: today },
      { name: 'Saturn', isRetrograde: true, startDate: '2025-06-20', endDate: '2025-11-05', lastUpdate: today },
      { name: 'Uranus', isRetrograde: false, startDate: null, endDate: null, lastUpdate: today },
      { name: 'Neptune', isRetrograde: true, startDate: '2025-06-30', endDate: '2025-12-06', lastUpdate: today },
      { name: 'Pluto', isRetrograde: true, startDate: '2025-05-01', endDate: '2025-10-15', lastUpdate: today }
    ];
  }
}

module.exports = new HorizonsService();
