const moment = require('moment');

/**
 * Fortune Telling Service - Astrological Interpretations
 * Provides personalized readings based on planetary movements and retrograde patterns
 */
class FortuneService {
    constructor() {
        this.zodiacSigns = [
            { name: 'Koç', element: 'Ateş', planet: 'Mars', dates: { start: '03-21', end: '04-19' } },
            { name: 'Boğa', element: 'Toprak', planet: 'Venus', dates: { start: '04-20', end: '05-20' } },
            { name: 'İkizler', element: 'Hava', planet: 'Mercury', dates: { start: '05-21', end: '06-20' } },
            { name: 'Yengeç', element: 'Su', planet: 'Moon', dates: { start: '06-21', end: '07-22' } },
            { name: 'Aslan', element: 'Ateş', planet: 'Sun', dates: { start: '07-23', end: '08-22' } },
            { name: 'Başak', element: 'Toprak', planet: 'Mercury', dates: { start: '08-23', end: '09-22' } },
            { name: 'Terazi', element: 'Hava', planet: 'Venus', dates: { start: '09-23', end: '10-22' } },
            { name: 'Akrep', element: 'Su', planet: 'Mars', dates: { start: '10-23', end: '11-21' } },
            { name: 'Yay', element: 'Ateş', planet: 'Jupiter', dates: { start: '11-22', end: '12-21' } },
            { name: 'Oğlak', element: 'Toprak', planet: 'Saturn', dates: { start: '12-22', end: '01-19' } },
            { name: 'Kova', element: 'Hava', planet: 'Uranus', dates: { start: '01-20', end: '02-18' } },
            { name: 'Balık', element: 'Su', planet: 'Neptune', dates: { start: '02-19', end: '03-20' } }
        ];

        this.planetMeanings = {
            'Mercury': {
                name: 'Merkür',
                keywords: ['iletişim', 'düşünce', 'öğrenme', 'seyahat', 'teknoloji'],
                retrograde: 'İletişim sorunları, teknolojik aksaklıklar, yanlış anlaşılmalar mümkün.',
                direct: 'Net iletişim, hızlı öğrenme, başarılı seyahatler dönemi.'
            },
            'Venus': {
                name: 'Venüs',
                keywords: ['aşk', 'güzellik', 'para', 'sanat', 'ilişkiler'],
                retrograde: 'Aşk hayatında gecikmeler, mali konularda dikkat, eski sevgililerle karşılaşma.',
                direct: 'Romantik fırsatlar, parasal kazanç, güzelliğin ön planda olduğu dönem.'
            },
            'Mars': {
                name: 'Mars',
                keywords: ['enerji', 'eylem', 'cesaret', 'rekabet', 'öfke'],
                retrograde: 'Enerji düşüklüğü, geciken projeler, sabırsızlık, çatışmalardan kaçınma.',
                direct: 'Yüksek enerji, cesur adımlar, rekabette başarı, liderlik dönemi.'
            },
            'Jupiter': {
                name: 'Jüpiter',
                keywords: ['büyüme', 'şans', 'bilgelik', 'seyahat', 'öğretim'],
                retrograde: 'İç gelişim dönemi, sabırlı olmak gerek, büyük kararları erteleme.',
                direct: 'Şanslı dönem, büyüme fırsatları, uzun seyahatler, öğretim ve öğrenme.'
            },
            'Saturn': {
                name: 'Satürn',
                keywords: ['disiplin', 'sorumluluk', 'sınırlar', 'otorite', 'karma'],
                retrograde: 'Geçmiş derslerini gözden geçirme, sorumlulukları yeniden düzenleme.',
                direct: 'Disiplinli çalışma meyvelerini verme, otorite kazanma, yapılandırma dönemi.'
            },
            'Uranus': {
                name: 'Uranüs',
                keywords: ['özgürlük', 'devrim', 'teknoloji', 'değişim', 'sürpriz'],
                retrograde: 'İç değişimler, beklenmedik gelişmeler, teknolojik sorunlar.',
                direct: 'Ani değişimler, özgürlük arayışı, teknolojik ilerleme, devrimci fikirler.'
            },
            'Neptune': {
                name: 'Neptün',
                keywords: ['rüyalar', 'sezgi', 'sanat', 'spiritüellik', 'yanılsama'],
                retrograde: 'Rüya dünyasından gerçeğe dönüş, illüzyonların yıkılması, içe bakış.',
                direct: 'Güçlü sezgiler, sanatsal ilham, spiritüel gelişim, hayal gücü aktif.'
            },
            'Pluto': {
                name: 'Plüton',
                keywords: ['dönüşüm', 'güç', 'yeniden doğuş', 'derinlik', 'gizli'],
                retrograde: 'Derin iç dönüşüm, geçmişi bırakma, psikolojik temizlik dönemi.',
                direct: 'Güçlü dönüşüm, yeniden doğuş, gizli güçlerin ortaya çıkması.'
            }
        };

        this.aspectMeanings = {
            conjunction: 'Güçlü birleşim - enerjiler bir araya geliyor',
            opposition: 'Karşıtlık - denge arayışı ve gerilim',
            trine: 'Uyumlu açı - kolay akan enerji',
            square: 'Zorlu açı - meydan okuma ve büyüme',
            sextile: 'Destekleyici açı - fırsatlar'
        };
    }

    /**
     * Doğum tarihine göre burç hesaplama
     */
    getZodiacSign(birthDate) {
        const date = moment(birthDate);
        const month = date.format('MM');
        const day = date.format('DD');
        const dateString = `${month}-${day}`;

        for (const sign of this.zodiacSigns) {
            if (this.isDateInRange(dateString, sign.dates)) {
                return sign;
            }
        }
        return this.zodiacSigns[0]; // Default to Aries
    }

    /**
     * Tarih aralığı kontrolü
     */
    isDateInRange(date, range) {
        // Handle year-crossing signs (Capricorn)
        if (range.start > range.end) {
            return date >= range.start || date <= range.end;
        }
        return date >= range.start && date <= range.end;
    }

    /**
     * Retrograd olan gezegenler için fal yorumu
     */
    generateRetrogradeReading(retrogradeData, userBirthDate = null) {
        let reading = {
            general: '',
            specific: [],
            advice: '',
            luckyDays: [],
            warnings: []
        };

        if (!retrogradeData || retrogradeData.length === 0) {
            reading.general = '🌟 Harika! Şu anda hiçbir gezegen retrograd değil. Bu, tüm alanların aktif ve ileriye dönük olduğu güzel bir dönem.';
            reading.advice = 'Bu dönemde yeni projeler başlatabilir, önemli kararlar alabilir ve hayatınızda ilerleme kaydedebilirsiniz.';
            return reading;
        }

        const retroPlanets = retrogradeData.filter(planet => planet.isRetrograde);
        
        if (retroPlanets.length === 0) {
            reading.general = '✨ Tüm gezegenler düz hareket halinde! Bu, manifestasyon ve ilerleme için mükemmel bir zaman.';
            reading.advice = 'Planlarınızı hayata geçirin, iletişim kurun ve cesur adımlar atın.';
            return reading;
        }

        // Genel durum
        reading.general = `🔄 Şu anda ${retroPlanets.length} gezegen retrograd durumda: ${retroPlanets.map(p => this.planetMeanings[p.name]?.name || p.name).join(', ')}. `;

        // Her retrograd gezegen için özel yorum
        retroPlanets.forEach(planet => {
            const planetInfo = this.planetMeanings[planet.name];
            if (planetInfo) {
                reading.specific.push({
                    planet: planetInfo.name,
                    effect: planetInfo.retrograde,
                    keywords: planetInfo.keywords,
                    startDate: planet.startDate,
                    endDate: planet.endDate
                });

                // Uyarılar
                if (planet.name === 'Mercury') {
                    reading.warnings.push('📱 Önemli sözleşmeler imzalamadan önce iki kez kontrol edin');
                    reading.warnings.push('💬 İletişimde net olmaya özen gösterin');
                }
                if (planet.name === 'Venus') {
                    reading.warnings.push('💝 Aşk konularında aceleci davranmayın');
                    reading.warnings.push('💰 Büyük harcamalar yapmaktan kaçının');
                }
                if (planet.name === 'Mars') {
                    reading.warnings.push('🔥 Öfke patlamalarına dikkat edin');
                    reading.warnings.push('⚡ Enerji seviyenizi dengeleyin');
                }
            }
        });

        // Genel tavsiye
        reading.advice = this.generateGeneralAdvice(retroPlanets);

        // Şanslı günler (retrograd olmayan gezegenlerin güçlü olduğu günler)
        reading.luckyDays = this.generateLuckyDays(retrogradeData);

        // Burç bazlı yorum
        if (userBirthDate) {
            const userSign = this.getZodiacSign(userBirthDate);
            reading.personalizedMessage = this.getPersonalizedMessage(userSign, retroPlanets);
        }

        return reading;
    }

    /**
     * Genel tavsiye oluşturma
     */
    generateGeneralAdvice(retroPlanets) {
        const advices = [
            '🧘‍♀️ Retrograd dönemler iç gelişim için mükemmel zamanlar. Meditasyon ve öz-farkındalık pratiği yapın.',
            '📝 Geçmişi gözden geçirin, tamamlanmamış işleri bitirin.',
            '🌱 Sabırlı olun, bu dönem geçici. Her şey daha da güzel olacak.',
            '🔄 "Re" ile başlayan aktivitelere odaklanın: Yeniden düzenle, onar, gözden geçir.',
        ];

        let specific = [];
        if (retroPlanets.some(p => p.name === 'Mercury')) {
            specific.push('Sözleşme ve önemli kararları ertelemeyi düşünün.');
        }
        if (retroPlanets.some(p => p.name === 'Venus')) {
            specific.push('Eski arkadaşlarınızla iletişime geçmek için güzel bir zaman.');
        }
        if (retroPlanets.some(p => p.name === 'Mars')) {
            specific.push('Fiziksel aktivitelerde daha dikkatli olun.');
        }

        return [...advices, ...specific].join(' ');
    }

    /**
     * Şanslı günler hesaplama
     */
    generateLuckyDays(allPlanets) {
        const luckyDays = [];
        const today = moment();
        
        for (let i = 0; i < 7; i++) {
            const date = today.clone().add(i, 'days');
            const dayOfWeek = date.format('dddd');
            
            // Haftanın günlerine göre gezegen etkisi
            const dayRulers = {
                'Monday': 'Moon',
                'Tuesday': 'Mars', 
                'Wednesday': 'Mercury',
                'Thursday': 'Jupiter',
                'Friday': 'Venus',
                'Saturday': 'Saturn',
                'Sunday': 'Sun'
            };

            const dayRuler = dayRulers[dayOfWeek];
            const isRetrograde = allPlanets.some(p => p.name === dayRuler && p.isRetrograde);
            
            if (!isRetrograde) {
                luckyDays.push({
                    date: date.format('DD.MM.YYYY'),
                    day: this.translateDay(dayOfWeek),
                    ruler: this.planetMeanings[dayRuler]?.name || dayRuler,
                    recommendation: this.getDayRecommendation(dayRuler)
                });
            }
        }

        return luckyDays;
    }

    /**
     * Gün önerisi
     */
    getDayRecommendation(planet) {
        const recommendations = {
            'Moon': 'Duygusal bağlantılar kurmak ve ev işleri için ideal',
            'Mars': 'Fiziksel aktivite ve yeni projelere başlamak için mükemmel',
            'Mercury': 'İletişim, öğrenme ve yazı yazmak için harika',
            'Jupiter': 'Öğretme, seyahat etme ve büyük resmi görmek için güzel',
            'Venus': 'Romantik randevular ve sanatsal aktiviteler için ideal',
            'Saturn': 'Organizasyon, planlama ve ciddi işler için uygun',
            'Sun': 'Liderlik, yaratıcılık ve kendini ifade etmek için mükemmel'
        };
        return recommendations[planet] || 'Genel aktiviteler için uygun';
    }

    /**
     * Kişiselleştirilmiş mesaj
     */
    getPersonalizedMessage(userSign, retroPlanets) {
        const messages = {
            'Koç': 'Koç burcu olarak doğal enerjiniz yüksek, retrograd dönemlerde sakin kalmaya odaklanın.',
            'Boğa': 'Boğa burcu olarak stabil yaşam tarzınız retrograd dönemlerde size avantaj sağlıyor.',
            'İkizler': 'İkizler burcu olarak iletişim yeteneğiniz Merkür retrograd döneminde özellikle dikkat istiyor.',
            'Yengeç': 'Yengeç burcu olarak duygusal zekânız bu dönemde size rehberlik edecek.',
            'Aslan': 'Aslan burcu olarak yaratıcı enerjiniz retrograd dönemlerde içe dönük projeler için kullanılabilir.',
            'Başak': 'Başak burcu olarak detaycı yapınız retrograd dönemlerde işleri gözden geçirmek için ideal.',
            'Terazi': 'Terazi burcu olarak denge arayışınız bu dönemde size yol gösterecek.',
            'Akrep': 'Akrep burcu olarak dönüşüm yeteneğiniz retrograd dönemlerde güçleniyor.',
            'Yay': 'Yay burcu olarak optimist yaklaşımınız bu dönemde umut verici.',
            'Oğlak': 'Oğlak burcu olarak sabırlı yapınız retrograd dönemler için mükemmel.',
            'Kova': 'Kova burcu olarak yenilikçi fikirleriniz bu dönemde olgunlaşabilir.',
            'Balık': 'Balık burcu olarak sezgileriniz retrograd dönemlerde daha da güçlü.'
        };

        return messages[userSign.name] || 'Burcunuzun enerjisi bu dönemde size rehberlik edecek.';
    }

    /**
     * Gün çevirisi
     */
    translateDay(englishDay) {
        const days = {
            'Monday': 'Pazartesi',
            'Tuesday': 'Salı',
            'Wednesday': 'Çarşamba', 
            'Thursday': 'Perşembe',
            'Friday': 'Cuma',
            'Saturday': 'Cumartesi',
            'Sunday': 'Pazar'
        };
        return days[englishDay] || englishDay;
    }

    /**
     * Aylık fal
     */
    async generateMonthlyFortune(month, year, birthDate = null) {
        try {
            // Bu ay için genel tema
            const monthThemes = {
                1: 'Yeni başlangıçlar ve hedef belirleme ayı',
                2: 'Aşk ve yaratıcılığa odaklanma zamanı', 
                3: 'İletişim ve öğrenmenin ön planda olduğu dönem',
                4: 'Ev ve aile odaklı aktiviteler için ideal',
                5: 'Sosyal bağlantılar ve eğlencenin zamanı',
                6: 'Sağlık ve organize olma odaklı dönem',
                7: 'Tatil ve dinlenme için mükemmel ay',
                8: 'Kariyer ve başarı odaklı enerji',
                9: 'Öğrenme ve spiritüel gelişim dönemi',
                10: 'Hedeflere ulaşma ve hasat zamanı',
                11: 'Toplumsal bağlantılar ve arkadaşlık',
                12: 'Yıl sonu değerlendirme ve ruhsal yenilenme'
            };

            return {
                theme: monthThemes[month],
                period: `${month}/${year}`,
                advice: 'Bu ay gezegen hareketlerini takip ederek daha bilinçli kararlar alabilirsiniz.',
                focus: 'Retrograd dönemlerde sabırlı olmak, düz hareket dönemlerinde aksiyona geçmek',
                opportunity: 'Gezegen enerjilerini lehinize kullanma fırsatı'
            };
        } catch (error) {
            throw new Error(`Aylık fal oluşturulurken hata: ${error.message}`);
        }
    }

    /**
     * Günlük fal
     */
    async generateDailyFortune(date, birthDate = null) {
        try {
            const targetDate = moment(date);
            const dayOfWeek = targetDate.format('dddd');
            
            // Günün yöneticisi
            const dayRulers = {
                'Monday': { planet: 'Moon', name: 'Ay' },
                'Tuesday': { planet: 'Mars', name: 'Mars' },
                'Wednesday': { planet: 'Mercury', name: 'Merkür' },
                'Thursday': { planet: 'Jupiter', name: 'Jüpiter' },
                'Friday': { planet: 'Venus', name: 'Venüs' },
                'Saturday': { planet: 'Saturn', name: 'Satürn' },
                'Sunday': { planet: 'Sun', name: 'Güneş' }
            };

            const dayRuler = dayRulers[dayOfWeek];

            return {
                date: targetDate.format('DD.MM.YYYY'),
                day: this.translateDay(dayOfWeek),
                ruler: dayRuler.name,
                energy: this.planetMeanings[dayRuler.planet]?.keywords.join(', ') || 'Genel enerji',
                advice: this.getDayRecommendation(dayRuler.planet),
                mood: this.getDayMood(dayRuler.planet),
                lucky: this.getLuckyElements(dayRuler.planet)
            };
        } catch (error) {
            throw new Error(`Günlük fal oluşturulurken hata: ${error.message}`);
        }
    }

    /**
     * Günlük ruh hali
     */
    getDayMood(planet) {
        const moods = {
            'Moon': 'Duygusal ve sezgisel',
            'Mars': 'Enerjik ve aktif',
            'Mercury': 'Zihinsel olarak uyanık',
            'Jupiter': 'İyimser ve büyüleyici',
            'Venus': 'Romantik ve sanatsal',
            'Saturn': 'Disiplinli ve odaklı',
            'Sun': 'Kendine güvenli ve yaratıcı'
        };
        return moods[planet] || 'Dengeli';
    }

    /**
     * Şanslı unsurlar
     */
    getLuckyElements(planet) {
        const elements = {
            'Moon': { color: 'Gümüş', number: 2, stone: 'İnci' },
            'Mars': { color: 'Kırmızı', number: 9, stone: 'Yakut' },
            'Mercury': { color: 'Sarı', number: 5, stone: 'Sitrin' },
            'Jupiter': { color: 'Mor', number: 3, stone: 'Ametist' },
            'Venus': { color: 'Pembe', number: 6, stone: 'Gül Kuvarsi' },
            'Saturn': { color: 'Siyah', number: 8, stone: 'Obsidien' },
            'Sun': { color: 'Altın', number: 1, stone: 'Topaz' }
        };
        return elements[planet] || { color: 'Beyaz', number: 7, stone: 'Kristal' };
    }
}

module.exports = new FortuneService();
