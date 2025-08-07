const express = require('express');
const router = express.Router();
const horizonsService = require('../services/horizonsService');
const AstrologyService = require('../services/astrologyService');

const astrologyService = new AstrologyService();

/**
 * GET /api/planets
 * Tüm gezegenler için mevcut pozisyonları al
 */
router.get('/', async (req, res) => {
  try {
    const date = req.query.date || new Date().toISOString().split('T')[0];
    const latitude = parseFloat(req.query.lat) || 28.7041;
    const longitude = parseFloat(req.query.lon) || 77.1025;

    const planetData = await astrologyService.getPlanetPositions(date, latitude, longitude);
    
    res.json({
      success: true,
      data: {
        date,
        location: { latitude, longitude },
        planets: planetData,
        retrogradePlanets: astrologyService.getRetrogradePlanets(planetData),
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Planets endpoint error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * GET /api/planets/:planetName
 * Belirli bir gezegen için detaylı analiz
 */
router.get('/:planetName', async (req, res) => {
  try {
    const { planetName } = req.params;
    const date = req.query.date || new Date().toISOString().split('T')[0];
    const latitude = parseFloat(req.query.lat) || 28.7041;
    const longitude = parseFloat(req.query.lon) || 77.1025;

    const planetData = await astrologyService.getPlanetPositions(date, latitude, longitude);
    const analysis = astrologyService.analyzePlanet(planetName, planetData);
    
    res.json({
      success: true,
      data: {
        date,
        location: { latitude, longitude },
        planet: analysis,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Planet analysis error:', error);
    res.status(404).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * GET /api/planets/:planetName/ephemeris
 * NASA Horizons'dan gezegen ephemeris verisi al
 */
router.get('/:planetName/ephemeris', async (req, res) => {
  try {
    const { planetName } = req.params;
    const startDate = req.query.startDate || new Date().toISOString().split('T')[0];
    const endDate = req.query.endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const step = req.query.step || '1d';

    const ephemerisData = await horizonsService.getPlanetEphemeris(planetName, startDate, endDate, step);
    const retrogradeAnalysis = horizonsService.analyzeRetrogradMotion(ephemerisData);
    
    res.json({
      success: true,
      data: {
        planet: planetName,
        startDate,
        endDate,
        step,
        ephemeris: retrogradeAnalysis.ephemerisData,
        retrogradeAnalysis: {
          isCurrentlyRetrograde: retrogradeAnalysis.isRetrograde,
          retrogradePeroids: retrogradeAnalysis.retrogradePeroids
        },
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Ephemeris endpoint error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * POST /api/planets/bulk-analysis
 * Çoklu gezegen analizi
 */
router.post('/bulk-analysis', async (req, res) => {
  try {
    const { planets, startDate, endDate, step } = req.body;
    
    if (!planets || !Array.isArray(planets)) {
      return res.status(400).json({
        success: false,
        error: 'Planets array is required',
        timestamp: new Date().toISOString()
      });
    }

    const analysisResults = await horizonsService.getMultiplePlanetsRetrograde(
      planets, 
      startDate || new Date().toISOString().split('T')[0],
      endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      step || '1d'
    );
    
    res.json({
      success: true,
      data: {
        planets,
        startDate,
        endDate,
        step,
        results: analysisResults,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Bulk analysis error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

module.exports = router;
