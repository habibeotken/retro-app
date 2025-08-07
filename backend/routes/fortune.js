const express = require('express');
const router = express.Router();
const fortuneService = require('../services/fortuneService');
const horizonsService = require('../services/horizonsService');

/**
 * @route GET /api/fortune/daily
 * @desc Günlük fal
 * @query date - Tarih (YYYY-MM-DD format)
 * @query birthDate - Doğum tarihi (opsiyonel)
 */
router.get('/daily', async (req, res) => {
    try {
        const { date, birthDate } = req.query;
        const targetDate = date || new Date().toISOString().split('T')[0];
        
        const dailyFortune = await fortuneService.generateDailyFortune(targetDate, birthDate);
        
        res.json({
            success: true,
            data: dailyFortune,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Günlük fal hatası:', error);
        res.status(500).json({
            success: false,
            error: 'Günlük fal oluşturulurken bir hata oluştu',
            details: error.message
        });
    }
});

/**
 * @route GET /api/fortune/monthly
 * @desc Aylık fal
 * @query month - Ay (1-12)
 * @query year - Yıl
 * @query birthDate - Doğum tarihi (opsiyonel)
 */
router.get('/monthly', async (req, res) => {
    try {
        const { month, year, birthDate } = req.query;
        const targetMonth = parseInt(month) || new Date().getMonth() + 1;
        const targetYear = parseInt(year) || new Date().getFullYear();
        
        const monthlyFortune = await fortuneService.generateMonthlyFortune(targetMonth, targetYear, birthDate);
        
        res.json({
            success: true,
            data: monthlyFortune,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Aylık fal hatası:', error);
        res.status(500).json({
            success: false,
            error: 'Aylık fal oluşturulurken bir hata oluştu',
            details: error.message
        });
    }
});

/**
 * @route GET /api/fortune/retrograde
 * @desc Retrograd durumuna göre fal yorumu
 * @query birthDate - Doğum tarihi (opsiyonel)
 */
router.get('/retrograde', async (req, res) => {
    try {
        const { birthDate } = req.query;
        
        // Mevcut retrograd durumunu al
        const retrogradeData = await horizonsService.getCurrentRetrogrades();
        
        // Fal yorumu oluştur
        const reading = fortuneService.generateRetrogradeReading(retrogradeData, birthDate);
        
        res.json({
            success: true,
            data: {
                reading,
                currentRetrogrades: retrogradeData.filter(p => p.isRetrograde),
                totalPlanets: retrogradeData.length
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Retrograd fal hatası:', error);
        res.status(500).json({
            success: false,
            error: 'Retrograd fal oluşturulurken bir hata oluştu',
            details: error.message
        });
    }
});

/**
 * @route GET /api/fortune/zodiac
 * @desc Burç bilgisi
 * @query birthDate - Doğum tarihi (YYYY-MM-DD format, zorunlu)
 */
router.get('/zodiac', async (req, res) => {
    try {
        const { birthDate } = req.query;
        
        if (!birthDate) {
            return res.status(400).json({
                success: false,
                error: 'Doğum tarihi gereklidir'
            });
        }
        
        const zodiacSign = fortuneService.getZodiacSign(birthDate);
        
        res.json({
            success: true,
            data: zodiacSign,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Burç bilgisi hatası:', error);
        res.status(500).json({
            success: false,
            error: 'Burç bilgisi alınırken bir hata oluştu',
            details: error.message
        });
    }
});

/**
 * @route GET /api/fortune/personalized
 * @desc Kişiselleştirilmiş tam fal
 * @query birthDate - Doğum tarihi (YYYY-MM-DD format, zorunlu)
 * @query type - Fal tipi: daily, weekly, monthly (default: daily)
 */
router.get('/personalized', async (req, res) => {
    try {
        const { birthDate, type = 'daily' } = req.query;
        
        if (!birthDate) {
            return res.status(400).json({
                success: false,
                error: 'Doğum tarihi gereklidir'
            });
        }
        
        // Burç bilgisi
        const zodiacSign = fortuneService.getZodiacSign(birthDate);
        
        // Mevcut retrograd durumu
        const retrogradeData = await horizonsService.getCurrentRetrogrades();
        const retrogradeReading = fortuneService.generateRetrogradeReading(retrogradeData, birthDate);
        
        // Günlük fal
        const dailyFortune = await fortuneService.generateDailyFortune(new Date(), birthDate);
        
        res.json({
            success: true,
            data: {
                user: {
                    zodiacSign,
                    birthDate
                },
                daily: dailyFortune,
                retrograde: retrogradeReading,
                currentDate: new Date().toISOString().split('T')[0],
                recommendations: [
                    '🌟 Güne pozitif düşüncelerle başlayın',
                    '🧘‍♀️ Meditasyon veya nefes egzersizi yapın',
                    '💫 Sezgilerinizi dinleyin',
                    '🌙 Ayın evresine dikkat edin',
                    '⭐ Şanslı renklerinizi giymeyi deneyin'
                ]
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Kişiselleştirilmiş fal hatası:', error);
        res.status(500).json({
            success: false,
            error: 'Kişiselleştirilmiş fal oluşturulurken bir hata oluştu',
            details: error.message
        });
    }
});

/**
 * @route GET /api/fortune/compatibility
 * @desc İki burç arasındaki uyumluluk
 * @query sign1 - İlk burç
 * @query sign2 - İkinci burç
 */
router.get('/compatibility', async (req, res) => {
    try {
        const { sign1, sign2 } = req.query;
        
        if (!sign1 || !sign2) {
            return res.status(400).json({
                success: false,
                error: 'İki burç adı gereklidir'
            });
        }
        
        // Basit uyumluluk hesaplaması
        const compatibility = calculateCompatibility(sign1, sign2);
        
        res.json({
            success: true,
            data: compatibility,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Uyumluluk hesaplama hatası:', error);
        res.status(500).json({
            success: false,
            error: 'Uyumluluk hesaplanırken bir hata oluştu',
            details: error.message
        });
    }
});

/**
 * Burç uyumluluğu hesaplama
 */
function calculateCompatibility(sign1, sign2) {
    const elementCompatibility = {
        'Ateş': ['Ateş', 'Hava'],
        'Toprak': ['Toprak', 'Su'],
        'Hava': ['Hava', 'Ateş'],
        'Su': ['Su', 'Toprak']
    };
    
    // Bu basit bir örnek - gerçekte daha karmaşık hesaplamalar yapılır
    const signs = {
        'Koç': 'Ateş', 'Aslan': 'Ateş', 'Yay': 'Ateş',
        'Boğa': 'Toprak', 'Başak': 'Toprak', 'Oğlak': 'Toprak',
        'İkizler': 'Hava', 'Terazi': 'Hava', 'Kova': 'Hava',
        'Yengeç': 'Su', 'Akrep': 'Su', 'Balık': 'Su'
    };
    
    const element1 = signs[sign1];
    const element2 = signs[sign2];
    
    if (!element1 || !element2) {
        return {
            compatibility: 'Bilinmiyor',
            percentage: 50,
            description: 'Burç bilgileri tam değil'
        };
    }
    
    const isCompatible = elementCompatibility[element1]?.includes(element2);
    
    return {
        signs: [sign1, sign2],
        elements: [element1, element2],
        compatibility: isCompatible ? 'Uyumlu' : 'Zorlu',
        percentage: isCompatible ? Math.floor(Math.random() * 30) + 70 : Math.floor(Math.random() * 40) + 30,
        description: isCompatible 
            ? 'Bu iki burç arasında doğal bir uyum var. Birbirlerini destekler ve güzel bir enerji yaratırlar.'
            : 'Bu burçlar arasında bazı zorluklar olabilir, ancak karşılıklı anlayış ile güzel bir ilişki kurulabilir.'
    };
}

module.exports = router;
