const express = require('express');
const router = express.Router();

/**
 * Basit Retrograd Bilgileri - Kullanıcı Dostu API
 */

// 2025 yılı için güncel retrograd tarihleri
const retrogradeData = {
  "Mercury": {
    name: "Merkür",
    periods: [
      { start: "2025-03-15", end: "2025-04-07", phase: "Geçmiş" },
      { start: "2025-07-18", end: "2025-08-11", phase: "Aktif" },
      { start: "2025-11-09", end: "2025-11-29", phase: "Yakında" }
    ],
    affects: "İletişim, teknoloji, seyahat, sözleşmeler",
    signs: ["İkizler", "Başak"],
    effects: {
      positive: ["Geçmişi gözden geçirme", "Eski dostlarla buluşma", "İç gözlem"],
      negative: ["İletişim sorunları", "Teknolojik aksaklıklar", "Gecikmeler"],
      advice: [
        "Önemli kararları ertelemeyin",
        "Teknolojik cihazlarınızı yedekleyin", 
        "İletişimde net ve açık olun",
        "Seyahat planlarınızı iki kez kontrol edin"
      ]
    }
  },
  "Venus": {
    name: "Venüs", 
    periods: [
      { start: "2025-03-01", end: "2025-04-12", phase: "Geçmiş" },
      { start: "2025-10-05", end: "2025-11-16", phase: "Yakında" }
    ],
    affects: "Aşk, para, güzellik, sanat, ilişkiler",
    signs: ["Boğa", "Terazi"],
    effects: {
      positive: ["Eski sevgililerle kapanış", "Sanatsal yaratıcılık", "İç güzellik"],
      negative: ["İlişki sorunları", "Mali zorluklar", "Estetik memnuniyetsizlik"],
      advice: [
        "Büyük harcamalar yapmayın",
        "İlişkilerde sabırlı olun",
        "Eski dostlarınızla iletişime geçin",
        "Sanatsal aktivitelere yönelin"
      ]
    }
  },
  "Mars": {
    name: "Mars",
    periods: [
      { start: "2025-01-06", end: "2025-02-23", phase: "Geçmiş" },
      { start: "2025-12-06", end: "2026-02-23", phase: "Yakında" }
    ],
    affects: "Enerji, eylem, cesaret, spor, rekabet",
    signs: ["Koç", "Akrep"],
    effects: {
      positive: ["İç güç keşfi", "Sabırlı hareket", "Stratejik planlama"],
      negative: ["Enerji düşüklüğü", "Öfke patlamaları", "Motivasyon kaybı"],
      advice: [
        "Fiziksel aktiviteyi azaltmayın",
        "Öfke kontrolü yapın",
        "Yeni projeleri ertelemeyin değil ama temkinli başlayın",
        "Enerji seviyenizi dengede tutun"
      ]
    }
  },
  "Jupiter": {
    name: "Jüpiter",
    periods: [
      { start: "2025-05-09", end: "2025-09-01", phase: "Yakında" }
    ],
    affects: "Büyüme, şans, öğrenme, seyahat, felsefe",
    signs: ["Yay", "Balık"],
    effects: {
      positive: ["İç bilgelik", "Spiritüel büyüme", "Sabırlı öğrenme"],
      negative: ["Büyük planların gecikmesi", "Aşırı iyimserlik", "Kaynak israfı"],
      advice: [
        "Büyük kararları acele etmeyin",
        "Öğrenmeye odaklanın",
        "Spiritüel gelişiminize yatırım yapın",
        "Seyahat planlarını esnek tutun"
      ]
    }
  },
  "Saturn": {
    name: "Satürn",
    periods: [
      { start: "2025-05-24", end: "2025-10-13", phase: "Yakında" }
    ],
    affects: "Disiplin, sorumluluk, kariyer, otorite",
    signs: ["Oğlak", "Kova"],
    effects: {
      positive: ["Sorumluluk alma", "Disiplin geliştirme", "Gerçekçi planlama"],
      negative: ["Otorite sorunları", "Kariyer engelleri", "Aşırı eleştiri"],
      advice: [
        "Sabırlı ve disiplinli olun",
        "Geçmiş hatalarınızdan ders çıkarın",
        "Uzun vadeli planlar yapın",
        "Sorumluluklarınızı gözden geçirin"
      ]
    }
  }
};

// Burç bilgileri
const zodiacSigns = {
  "Koç": { 
    dates: "21 Mart - 19 Nisan", 
    element: "Ateş",
    planet: "Mars",
    traits: "Lider, cesur, enerjik"
  },
  "Boğa": { 
    dates: "20 Nisan - 20 Mayıs", 
    element: "Toprak",
    planet: "Venüs", 
    traits: "Sabırlı, güvenilir, sanatsal"
  },
  "İkizler": { 
    dates: "21 Mayıs - 20 Haziran", 
    element: "Hava",
    planet: "Merkür",
    traits: "İletişimci, meraklı, çok yönlü"
  },
  "Yengeç": { 
    dates: "21 Haziran - 22 Temmuz", 
    element: "Su",
    planet: "Ay",
    traits: "Duygusal, koruyucu, sezgisel"
  },
  "Aslan": { 
    dates: "23 Temmuz - 22 Ağustos", 
    element: "Ateş",
    planet: "Güneş",
    traits: "Yaratıcı, gururlu, cömert"
  },
  "Başak": { 
    dates: "23 Ağustos - 22 Eylül", 
    element: "Toprak",
    planet: "Merkür",
    traits: "Detaycı, pratik, hizmet odaklı"
  },
  "Terazi": { 
    dates: "23 Eylül - 22 Ekim", 
    element: "Hava",
    planet: "Venüs",
    traits: "Dengeli, adil, diplomatik"
  },
  "Akrep": { 
    dates: "23 Ekim - 21 Kasım", 
    element: "Su",
    planet: "Mars/Plüton",
    traits: "Yoğun, gizemli, dönüştürücü"
  },
  "Yay": { 
    dates: "22 Kasım - 21 Aralık", 
    element: "Ateş",
    planet: "Jüpiter",
    traits: "Özgür, felsefi, macera arayışında"
  },
  "Oğlak": { 
    dates: "22 Aralık - 19 Ocak", 
    element: "Toprak",
    planet: "Satürn",
    traits: "Disiplinli, hırslı, sorumlu"
  },
  "Kova": { 
    dates: "20 Ocak - 18 Şubat", 
    element: "Hava",
    planet: "Satürn/Uranüs",
    traits: "Özgün, ilerici, insancıl"
  },
  "Balık": { 
    dates: "19 Şubat - 20 Mart", 
    element: "Su",
    planet: "Jüpiter/Neptün",
    traits: "Sezgisel, yaratıcı, şefkatli"
  }
};

/**
 * @route GET /api/simple/current
 * @desc Şu anda aktif olan retrograd durumları
 */
router.get('/current', (req, res) => {
  try {
    const today = new Date();
    const currentRetrogrades = [];

    Object.keys(retrogradeData).forEach(planet => {
      const planetData = retrogradeData[planet];
      planetData.periods.forEach(period => {
        const startDate = new Date(period.start);
        const endDate = new Date(period.end);
        
        if (today >= startDate && today <= endDate) {
          currentRetrogrades.push({
            planet: planetData.name,
            period: period,
            affects: planetData.affects,
            signs: planetData.signs,
            effects: planetData.effects
          });
        }
      });
    });

    res.json({
      success: true,
      data: {
        currentDate: today.toISOString().split('T')[0],
        activeRetrogrades: currentRetrogrades,
        count: currentRetrogrades.length,
        message: currentRetrogrades.length === 0 
          ? "🌟 Harika! Şu anda hiçbir gezegen retrograd değil!" 
          : `🔄 ${currentRetrogrades.length} gezegen şu anda retrograd durumda.`
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Retrograd bilgileri alınırken hata oluştu'
    });
  }
});

/**
 * @route GET /api/simple/upcoming
 * @desc Yaklaşan retrograd dönemleri
 */
router.get('/upcoming', (req, res) => {
  try {
    const today = new Date();
    const upcomingRetrogrades = [];

    Object.keys(retrogradeData).forEach(planet => {
      const planetData = retrogradeData[planet];
      planetData.periods.forEach(period => {
        const startDate = new Date(period.start);
        
        if (startDate > today) {
          const daysUntil = Math.ceil((startDate - today) / (1000 * 60 * 60 * 24));
          upcomingRetrogrades.push({
            planet: planetData.name,
            period: period,
            daysUntil: daysUntil,
            affects: planetData.affects,
            signs: planetData.signs,
            advice: planetData.effects.advice
          });
        }
      });
    });

    // Tarihe göre sırala
    upcomingRetrogrades.sort((a, b) => a.daysUntil - b.daysUntil);

    res.json({
      success: true,
      data: {
        upcomingRetrogrades: upcomingRetrogrades.slice(0, 5), // En yakın 5 tane
        nextRetrograde: upcomingRetrogrades[0] || null
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Yaklaşan retrograd bilgileri alınırken hata oluştu'
    });
  }
});

/**
 * @route GET /api/simple/sign/:signName
 * @desc Belirli bir burca göre retrograd etkileri
 */
router.get('/sign/:signName', (req, res) => {
  try {
    const signName = req.params.signName;
    const signInfo = zodiacSigns[signName];
    
    if (!signInfo) {
      return res.status(404).json({
        success: false,
        error: 'Burç bulunamadı'
      });
    }

    const today = new Date();
    const relevantRetrogrades = [];

    Object.keys(retrogradeData).forEach(planet => {
      const planetData = retrogradeData[planet];
      
      // Bu gezegen bu burcu etkiliyor mu?
      if (planetData.signs.includes(signName) || signInfo.planet.includes(planetData.name)) {
        planetData.periods.forEach(period => {
          const startDate = new Date(period.start);
          const endDate = new Date(period.end);
          
          // Aktif veya yaklaşan dönemler
          if (endDate >= today) {
            const isActive = today >= startDate && today <= endDate;
            const daysUntil = isActive ? 0 : Math.ceil((startDate - today) / (1000 * 60 * 60 * 24));
            
            relevantRetrogrades.push({
              planet: planetData.name,
              period: period,
              isActive: isActive,
              daysUntil: daysUntil,
              affects: planetData.affects,
              effects: planetData.effects,
              connection: planetData.signs.includes(signName) ? 'Yönetici gezegen' : 'Etki alanı'
            });
          }
        });
      }
    });

    res.json({
      success: true,
      data: {
        sign: {
          name: signName,
          ...signInfo
        },
        retrogrades: relevantRetrogrades,
        advice: generateSignAdvice(signName, relevantRetrogrades)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Burç bilgileri alınırken hata oluştu'
    });
  }
});

/**
 * @route GET /api/simple/all
 * @desc Tüm retrograd bilgileri
 */
router.get('/all', (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        retrogrades: retrogradeData,
        signs: zodiacSigns,
        lastUpdated: "2025-08-07"
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Tüm bilgiler alınırken hata oluştu'
    });
  }
});

/**
 * Burç için özel tavsiye oluştur
 */
function generateSignAdvice(signName, retrogrades) {
  const baseAdvice = {
    "Koç": "Enerjinizi kontrol edin, sabırlı olun",
    "Boğa": "Mali konularda dikkatli olun, değişimlere açık olun", 
    "İkizler": "İletişiminizi net tutun, teknolojiye dikkat edin",
    "Yengeç": "Duygularınızı dengeleyin, aile ilişkilerinize odaklanın",
    "Aslan": "Ego kontrolü yapın, yaratıcılığınızı kullanın",
    "Başak": "Detaylara takılmayın, esneklik gösterin",
    "Terazi": "İlişki dengelerinizi gözden geçirin",
    "Akrep": "Dönüşüm süreçlerinizi kucaklayın",
    "Yay": "Büyük planlarınızı gözden geçirin, sabırlı olun",
    "Oğlak": "Kariyer hedeflerinizi yeniden değerlendirin",
    "Kova": "Özgürlük arzunuzu dengeleyin, toplum odaklı düşünün",
    "Balık": "Sezgilerinizi dinleyin, hayal gücünüzü kullanın"
  };

  return [baseAdvice[signName] || "Genel olarak sabırlı ve anlayışlı olun"];
}

module.exports = router;
