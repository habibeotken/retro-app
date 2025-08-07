const express = require('express');
const router = express.Router();
const horizonsService = require('../services/horizonsService');
const AstrologyService = require('../services/astrologyService');

const astrologyService = new AstrologyService();

/**
 * GET /api/retro/current
 * Şu anda retrograde olan gezegenler
 */
router.get('/current', async (req, res) => {
  try {
    const date = req.query.date || new Date().toISOString().split('T')[0];
    const latitude = parseFloat(req.query.lat) || 28.7041;
    const longitude = parseFloat(req.query.lon) || 77.1025;

    const planetData = await astrologyService.getPlanetPositions(date, latitude, longitude);
    const retrogradePlanets = astrologyService.getRetrogradePlanets(planetData);
    
    // Her retrograde gezegen için ek analiz
    const detailedAnalysis = retrogradePlanets.map(planet => 
      astrologyService.analyzePlanet(planet.name, planetData)
    );

    res.json({
      success: true,
      data: {
        date,
        location: { latitude, longitude },
        retrogradeCount: retrogradePlanets.length,
        retrogradePlanets: detailedAnalysis,
        summary: {
          hasRetrogrades: retrogradePlanets.length > 0,
          planetsInRetrograde: retrogradePlanets.map(p => p.name),
          strongestRetrograde: detailedAnalysis.find(p => Math.abs(p.speed) === Math.max(...detailedAnalysis.map(x => Math.abs(x.speed))))
        },
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Current retro endpoint error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * GET /api/retro/forecast
 * Gelecek retrograde tahminleri
 */
router.get('/forecast', async (req, res) => {
  try {
    const startDate = req.query.startDate || new Date().toISOString().split('T')[0];
    const days = parseInt(req.query.days) || 90;
    const planets = req.query.planets ? req.query.planets.split(',') : ['mercury', 'venus', 'mars'];
    
    const endDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    const forecast = await horizonsService.getMultiplePlanetsRetrograde(planets, startDate, endDate, '1d');
    
    // Forecast verilerini düzenle
    const forecastSummary = {};
    const upcomingRetrogrades = [];
    
    for (const [planet, data] of Object.entries(forecast)) {
      forecastSummary[planet] = {
        currentlyRetrograde: data.isRetrograde,
        upcomingRetrogrades: data.retrogradePeroids.length,
        longestPeriod: data.retrogradePeroids.reduce((max, period) => 
          period.duration > (max?.duration || 0) ? period : max, null
        )
      };

      // Gelecekteki retrograde dönemleri ekle
      data.retrogradePeroids.forEach(period => {
        upcomingRetrogrades.push({
          planet,
          startDate: period.startDate,
          endDate: period.endDate,
          duration: period.duration
        });
      });
    }

    // Tarihe göre sırala
    upcomingRetrogrades.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

    res.json({
      success: true,
      data: {
        forecastPeriod: { startDate, endDate, days },
        planets,
        summary: forecastSummary,
        upcomingRetrogrades: upcomingRetrogrades.slice(0, 10), // İlk 10 retrograde
        detailedForecast: forecast,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Forecast endpoint error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * GET /api/retro/history
 * Geçmiş retrograde verileri
 */
router.get('/history', async (req, res) => {
  try {
    const endDate = req.query.endDate || new Date().toISOString().split('T')[0];
    const days = parseInt(req.query.days) || 365;
    const planets = req.query.planets ? req.query.planets.split(',') : ['mercury', 'venus', 'mars'];
    
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    const history = await horizonsService.getMultiplePlanetsRetrograde(planets, startDate, endDate, '1d');
    
    // Geçmiş verileri analiz et
    const historyStats = {};
    const allRetrogrades = [];
    
    for (const [planet, data] of Object.entries(history)) {
      const completedRetrogrades = data.retrogradePeroids.filter(period => period.endDate);
      
      historyStats[planet] = {
        totalRetrogrades: completedRetrogrades.length,
        averageDuration: completedRetrogrades.length > 0 ? 
          completedRetrogrades.reduce((sum, p) => sum + p.duration, 0) / completedRetrogrades.length : 0,
        longestRetrograde: completedRetrogrades.reduce((max, period) => 
          period.duration > (max?.duration || 0) ? period : max, null
        ),
        shortestRetrograde: completedRetrogrades.reduce((min, period) => 
          period.duration < (min?.duration || Infinity) ? period : min, null
        )
      };

      completedRetrogrades.forEach(period => {
        allRetrogrades.push({
          planet,
          ...period
        });
      });
    }

    // En son retrogradeleri tarihe göre sırala
    allRetrogrades.sort((a, b) => new Date(b.startDate) - new Date(a.startDate));

    res.json({
      success: true,
      data: {
        historyPeriod: { startDate, endDate, days },
        planets,
        statistics: historyStats,
        recentRetrogrades: allRetrogrades.slice(0, 10),
        detailedHistory: history,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('History endpoint error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * GET /api/retro/calendar
 * Retrograde takvimi
 */
router.get('/calendar', async (req, res) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const planets = req.query.planets ? req.query.planets.split(',') : 
      ['mercury', 'venus', 'mars', 'jupiter', 'saturn'];
    
    const startDate = `${year}-01-01`;
    const endDate = `${year}-12-31`;
    
    const yearData = await horizonsService.getMultiplePlanetsRetrograde(planets, startDate, endDate, '1d');
    
    // Aylık özet oluştur
    const monthlyCalendar = {};
    for (let month = 1; month <= 12; month++) {
      monthlyCalendar[month] = {
        month,
        monthName: new Date(year, month - 1).toLocaleString('tr-TR', { month: 'long' }),
        retrogradeEvents: [],
        activePlanets: new Set()
      };
    }

    // Retrograde dönemlerini aylara dağıt
    for (const [planet, data] of Object.entries(yearData)) {
      data.retrogradePeroids.forEach(period => {
        const startMonth = new Date(period.startDate).getMonth() + 1;
        const endMonth = new Date(period.endDate || period.startDate).getMonth() + 1;
        
        for (let month = startMonth; month <= endMonth; month++) {
          if (monthlyCalendar[month]) {
            monthlyCalendar[month].retrogradeEvents.push({
              planet,
              startDate: period.startDate,
              endDate: period.endDate,
              duration: period.duration
            });
            monthlyCalendar[month].activePlanets.add(planet);
          }
        }
      });
    }

    // Set'leri array'e çevir
    Object.values(monthlyCalendar).forEach(month => {
      month.activePlanets = Array.from(month.activePlanets);
    });

    res.json({
      success: true,
      data: {
        year,
        planets,
        calendar: monthlyCalendar,
        yearSummary: {
          totalRetrogrades: Object.values(yearData).reduce((sum, data) => sum + data.retrogradePeroids.length, 0),
          mostActiveMonth: Object.values(monthlyCalendar).reduce((max, month) => 
            month.retrogradeEvents.length > (max?.retrogradeEvents?.length || 0) ? month : max, {}
          )
        },
        detailedData: yearData,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Calendar endpoint error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

module.exports = router;
