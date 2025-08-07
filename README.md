# 🪐 Retro Planet Tracker

Modern ve kapsamlı bir retrograde gezegen takip uygulaması. NASA JPL Horizons API ve Astroloji API'leri entegrasyonu ile gerçek zamanlı gezegen hareketleri analizi.

## ✨ Özellikler

### 🌟 Ana Özellikler
- **Gerçek Zamanlı Takip**: Anlık gezegen pozisyonları ve retrograde durumları
- **NASA Verileri**: JPL Horizons sistemi ile yüksek doğrulukta astronomik veriler  
- **Retrograde Analizi**: Detaylı hareket analizi ve tahmin algoritmaları
- **İnteraktif Takvim**: Yıllık retrograde olayları görselleştirmesi
- **Responsive Tasarım**: Tüm cihazlarda optimum kullanım deneyimi

### 📊 Veri Kaynakları
- **NASA JPL Horizons**: Resmi astronomik efemeris verileri
- **Astrology API**: Astrolojik pozisyon hesaplamaları
- **Gerçek Zamanlı**: Güncel koordinat ve hareket verisi

### 🎯 Kullanım Alanları
- Astroloji meraklıları için retrograde takibi
- Astronomik araştırmalar için veri analizi
- Eğitim amaçlı gezegen hareketleri öğrenimi
- Kişisel astrolojik planlama ve analiz

## 🏗️ Mimari

```
retro-app/
├── backend/               # Node.js/Express API Server
│   ├── routes/           # API endpoints (/planets, /retro)
│   ├── services/         # NASA & Astrology API entegrasyonu
│   ├── server.js         # Ana sunucu dosyası
│   └── Dockerfile        # Backend container
├── frontend/             # React Web Uygulaması  
│   ├── src/
│   │   ├── components/   # UI bileşenleri
│   │   ├── pages/        # Ana sayfalar
│   │   └── services/     # API servisleri
│   └── Dockerfile        # Frontend container
├── docker-compose.yml    # Production deployment
└── docker-compose.dev.yml # Development environment
```

## 🚀 Hızlı Başlangıç

### Gereksinimler
- Node.js 18+
- Docker & Docker Compose
- Modern web tarayıcısı

### 1. Projeyi Klonlayın
```bash
git clone <repository-url>
cd retro-app
```

### 2. Development Ortamını Başlatın
```bash
# Tüm servisleri başlat
docker-compose -f docker-compose.dev.yml up --build

# Veya manuel kurulum:
# Backend
cd backend
npm install
npm run dev

# Frontend (yeni terminal)
cd frontend  
npm install
npm start
```

### 3. Uygulamaya Erişin
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/health

## 🔧 Konfigürasyon

### Environment Variables
Backend `.env` dosyası:
```env
# API Anahtarları
ASTROLOGY_API_KEY=your_api_key_here

# Server Ayarları
NODE_ENV=development
PORT=5000
ALLOWED_ORIGINS=http://localhost:3000

# Rate Limiting
API_RATE_LIMIT=100
API_WINDOW_MS=900000
```

Frontend environment:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## 📡 API Endpoints

### Gezegenler
```http
GET /api/planets                    # Tüm gezegen pozisyonları
GET /api/planets/{name}             # Belirli gezegen analizi  
GET /api/planets/{name}/ephemeris   # NASA Horizons verisi
POST /api/planets/bulk-analysis     # Çoklu gezegen analizi
```

### Retrograde
```http
GET /api/retro/current    # Mevcut retrograde durumu
GET /api/retro/forecast   # Gelecek tahminleri  
GET /api/retro/history    # Geçmiş veriler
GET /api/retro/calendar   # Yıllık takvim
```

### Örnek API Kullanımı
```javascript
// Mevcut retrograde gezegenler
const response = await fetch('/api/retro/current');
const data = await response.json();

// Merkür'ün ephemeris verisi
const ephemeris = await fetch('/api/planets/mercury/ephemeris?startDate=2024-01-01&endDate=2024-12-31');
```

## 🐳 Production Deployment

### Docker Compose ile
```bash
# Production build
docker-compose up --build -d

# Logları izle
docker-compose logs -f

# Servisleri durdur
docker-compose down
```

### Manuel Deployment
```bash
# Backend build
cd backend
npm install --production
npm start

# Frontend build  
cd frontend
npm install
npm run build
```

## 🎨 Teknik Detaylar

### Backend Stack
- **Framework**: Express.js
- **Security**: Helmet, CORS, Rate Limiting
- **HTTP Client**: Axios
- **Utilities**: Moment.js, Compression
- **Health Checks**: Built-in monitoring

### Frontend Stack  
- **Framework**: React 18
- **UI Library**: Material-UI (MUI)
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Charts**: Chart.js + React-Chartjs-2
- **State Management**: React Hooks

### API Entegrasyonu
- **NASA JPL Horizons**: Resmi astronomik veriler
- **Error Handling**: Graceful fallbacks ve retry logic
- **Caching**: Redis ile response caching
- **Rate Limiting**: API limitlerine uyumlu istekler

## 🧪 Test & Development

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend  
npm test
```

### API Health Check
```bash
curl http://localhost:5000/health
```

## 🔍 Troubleshooting

### Yaygın Sorunlar

1. **API Bağlantı Hatası**
   ```bash
   # Backend'in çalıştığını kontrol edin
   docker-compose ps
   curl http://localhost:5000/health
   ```

2. **CORS Hatası**
   ```bash
   # Frontend URL'ini backend ALLOWED_ORIGINS'e ekleyin
   ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
   ```

3. **NASA API Rate Limiting**
   ```javascript
   // Servis otomatik retry ve fallback mekanizması içerir
   // .env dosyasında API_RATE_LIMIT ayarlayın
   ```

### Debug Modu
```bash
# Backend debug logs
DEBUG=retro:* npm run dev

# Frontend verbose
REACT_APP_DEBUG=true npm start
```

## 🤝 Katkıda Bulunma

1. Repository'yi fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Değişikliklerinizi commit edin (`git commit -m 'Add amazing feature'`)
4. Branch'inizi push edin (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

## 📄 Lisans

Bu proje MIT lisansı altında lisanslanmıştır. Detaylar için `LICENSE` dosyasına bakınız.

## 🙏 Teşekkürler

- **NASA JPL**: Horizons API için
- **Astrology API**: Pozisyon verileri için  
- **Material-UI**: UI framework için
- **React**: Frontend framework için
- **Express.js**: Backend framework için

---

**Not**: Bu uygulama NASA JPL Horizons API'sinden alınan gerçek astronomik veriler kullanmaktadır. Astrolojik yorumlar eğitim ve eğlence amaçlıdır.

🚀 **Başarılı bir retrograde takibi!** 🪐
