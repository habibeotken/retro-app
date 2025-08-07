import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Chip,
  CircularProgress,
  Alert,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Tab,
  Tabs,
} from '@mui/material';
import {
  RotateLeft,
  ExpandMore,
  Timeline,
  History,
  TrendingUp,
  Warning,
  Info,
} from '@mui/icons-material';
import { retroService } from '../services/api';

const RetroPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [currentRetro, setCurrentRetro] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [forecastDays, setForecastDays] = useState(90);
  const [historyDays, setHistoryDays] = useState(365);

  useEffect(() => {
    loadRetroData();
  }, []);

  const loadRetroData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load current retrograde data
      const currentData = await retroService.getCurrentRetrograde();
      setCurrentRetro(currentData);

      // Load forecast
      const forecastData = await retroService.getForecast(null, forecastDays, [
        'mercury', 'venus', 'mars', 'jupiter', 'saturn'
      ]);
      setForecast(forecastData);

      // Load history
      const historyData = await retroService.getHistory(null, historyDays, [
        'mercury', 'venus', 'mars', 'jupiter', 'saturn'
      ]);
      setHistory(historyData);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const RetrogradeCard = ({ planet }) => (
    <Card sx={{ mb: 2, background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)', color: 'white' }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
          <Typography variant="h6" component="div">
            {planet.name}
          </Typography>
          <Chip
            label="RETROGRADE"
            size="small"
            sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}
          />
        </Box>
        
        <Typography variant="body2" sx={{ mb: 1, opacity: 0.9 }}>
          Pozisyon: {planet.position}
        </Typography>
        
        <Typography variant="body2" sx={{ mb: 1, opacity: 0.9 }}>
          Hız: {Math.abs(planet.speed).toFixed(2)}°/gün (Geriye doğru)
        </Typography>

        {planet.analysis && (
          <Box sx={{ mt: 2, p: 2, bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 1 }}>
            <Typography variant="subtitle2" gutterBottom>
              Analiz Detayları
            </Typography>
            <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
              • Hareket Türü: {planet.analysis.motionType}
            </Typography>
            <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
              • Hız Sınıflandırması: {planet.analysis.speedClassification}
            </Typography>
            <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
              • Burç Yöneticisi: {planet.analysis.signRuler}
            </Typography>
            <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
              • Retrograde Sıklığı: {planet.analysis.retrogradeFrequency}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );

  const UpcomingEventsList = ({ events }) => (
    <List>
      {events.map((event, index) => (
        <ListItem
          key={index}
          sx={{
            bgcolor: index % 2 === 0 ? 'action.hover' : 'transparent',
            borderRadius: 1,
            mb: 1
          }}
        >
          <ListItemIcon>
            <RotateLeft color="secondary" />
          </ListItemIcon>
          <ListItemText
            primary={
              <Typography variant="subtitle1" sx={{ textTransform: 'capitalize' }}>
                {event.planet} Retrograde
              </Typography>
            }
            secondary={
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Başlangıç: {new Date(event.startDate).toLocaleDateString('tr-TR')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Süre: {event.duration} gün
                </Typography>
              </Box>
            }
          />
        </ListItem>
      ))}
    </List>
  );

  const StatCard = ({ title, value, subtitle, color = 'primary' }) => (
    <Card>
      <CardContent sx={{ textAlign: 'center' }}>
        <Typography variant="h4" color={color} gutterBottom>
          {value}
        </Typography>
        <Typography variant="h6" gutterBottom>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <Box textAlign="center">
          <CircularProgress size={60} />
          <Typography variant="h6" sx={{ mt: 2 }}>
            Retrograde verileri yükleniyor...
          </Typography>
        </Box>
      </Box>
    );
  }

  const retrogradePlanets = currentRetro?.data?.retrogradePlanets || [];
  const upcomingEvents = forecast?.data?.upcomingRetrogrades || [];
  const recentEvents = history?.data?.recentRetrogrades || [];

  return (
    <Box>
      {/* Header */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          <RotateLeft sx={{ mr: 2, verticalAlign: 'middle' }} />
          Retrograde Analizi
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Gezegenlerın retrograde hareketlerinin detaylı analizi ve tahminleri
        </Typography>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label="Mevcut Durum" icon={<Warning />} />
          <Tab label="Tahmin" icon={<TrendingUp />} />
          <Tab label="Geçmiş" icon={<History />} />
        </Tabs>
      </Paper>

      {/* Tab Content */}
      {activeTab === 0 && (
        <Grid container spacing={3}>
          {/* Current Retrograde Status */}
          <Grid item xs={12} lg={8}>
            <Card>
              <CardContent>
                <Typography variant="h5" gutterBottom>
                  Şu Anda Retrograde Olan Gezegenler
                </Typography>
                
                {retrogradePlanets.length > 0 ? (
                  <>
                    <Alert severity="warning" sx={{ mb: 3 }}>
                      <strong>{retrogradePlanets.length}</strong> gezegen şu anda retrograde halde!
                    </Alert>
                    {retrogradePlanets.map((planet, index) => (
                      <RetrogradeCard key={index} planet={planet} />
                    ))}
                  </>
                ) : (
                  <Alert severity="success">
                    <strong>Harika!</strong> Şu anda hiçbir gezegen retrograde değil.
                  </Alert>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Summary Stats */}
          <Grid item xs={12} lg={4}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <StatCard
                  title="Retrograde Gezegen"
                  value={retrogradePlanets.length}
                  subtitle="Şu anda aktif"
                  color="error"
                />
              </Grid>
              <Grid item xs={12}>
                <StatCard
                  title="Direct Gezegen"
                  value={currentRetro?.data?.planets?.length - retrogradePlanets.length || 0}
                  subtitle="Normal hareket"
                  color="success"
                />
              </Grid>
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      En Güçlü Retrograde
                    </Typography>
                    {currentRetro?.data?.summary?.strongestRetrograde ? (
                      <Box>
                        <Typography variant="h5" color="error">
                          {currentRetro.data.summary.strongestRetrograde.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {Math.abs(currentRetro.data.summary.strongestRetrograde.speed).toFixed(2)}°/gün
                        </Typography>
                      </Box>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        Retrograde gezegen yok
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      )}

      {activeTab === 1 && (
        <Grid container spacing={3}>
          {/* Forecast Controls */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" gap={2} mb={2}>
                  <TextField
                    label="Tahmin Süresi (Gün)"
                    type="number"
                    value={forecastDays}
                    onChange={(e) => setForecastDays(parseInt(e.target.value) || 90)}
                    sx={{ width: 200 }}
                  />
                  <Button
                    variant="contained"
                    onClick={loadRetroData}
                    disabled={loading}
                  >
                    Güncelle
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Upcoming Events */}
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h5" gutterBottom>
                  Yaklaşan Retrograde Olayları
                </Typography>
                
                {upcomingEvents.length > 0 ? (
                  <UpcomingEventsList events={upcomingEvents} />
                ) : (
                  <Alert severity="info">
                    Seçilen süre içinde retrograde olayı beklenmemektedir.
                  </Alert>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Forecast Summary */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Tahmin Özeti
                </Typography>
                
                {forecast?.data?.summary && (
                  <Box>
                    {Object.entries(forecast.data.summary).map(([planet, data]) => (
                      <Accordion key={planet} sx={{ mb: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMore />}>
                          <Typography sx={{ textTransform: 'capitalize' }}>
                            {planet}
                          </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                          <Typography variant="body2" sx={{ mb: 1 }}>
                            Şu anda retrograde: {data.currentlyRetrograde ? 'Evet' : 'Hayır'}
                          </Typography>
                          <Typography variant="body2" sx={{ mb: 1 }}>
                            Gelecek retrograde: {data.upcomingRetrogrades}
                          </Typography>
                          {data.longestPeriod && (
                            <Typography variant="body2">
                              En uzun süre: {data.longestPeriod.duration} gün
                            </Typography>
                          )}
                        </AccordionDetails>
                      </Accordion>
                    ))}
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {activeTab === 2 && (
        <Grid container spacing={3}>
          {/* History Controls */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" gap={2} mb={2}>
                  <TextField
                    label="Geçmiş Süresi (Gün)"
                    type="number"
                    value={historyDays}
                    onChange={(e) => setHistoryDays(parseInt(e.target.value) || 365)}
                    sx={{ width: 200 }}
                  />
                  <Button
                    variant="contained"
                    onClick={loadRetroData}
                    disabled={loading}
                  >
                    Güncelle
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Recent Events */}
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h5" gutterBottom>
                  Son Retrograde Olayları
                </Typography>
                
                {recentEvents.length > 0 ? (
                  <List>
                    {recentEvents.map((event, index) => (
                      <ListItem
                        key={index}
                        sx={{
                          bgcolor: index % 2 === 0 ? 'action.hover' : 'transparent',
                          borderRadius: 1,
                          mb: 1
                        }}
                      >
                        <ListItemIcon>
                          <History color="primary" />
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Typography variant="subtitle1" sx={{ textTransform: 'capitalize' }}>
                              {event.planet} Retrograde
                            </Typography>
                          }
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary">
                                {new Date(event.startDate).toLocaleDateString('tr-TR')} - 
                                {new Date(event.endDate).toLocaleDateString('tr-TR')}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                Süre: {event.duration} gün
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <Alert severity="info">
                    Seçilen süre içinde retrograde olayı bulunamadı.
                  </Alert>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* History Statistics */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  İstatistikler
                </Typography>
                
                {history?.data?.statistics && (
                  <Box>
                    {Object.entries(history.data.statistics).map(([planet, stats]) => (
                      <Accordion key={planet} sx={{ mb: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMore />}>
                          <Typography sx={{ textTransform: 'capitalize' }}>
                            {planet}
                          </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                          <Typography variant="body2" sx={{ mb: 1 }}>
                            Toplam retrograde: {stats.totalRetrogrades}
                          </Typography>
                          <Typography variant="body2" sx={{ mb: 1 }}>
                            Ortalama süre: {Math.round(stats.averageDuration)} gün
                          </Typography>
                          {stats.longestRetrograde && (
                            <Typography variant="body2" sx={{ mb: 1 }}>
                              En uzun: {stats.longestRetrograde.duration} gün
                            </Typography>
                          )}
                          {stats.shortestRetrograde && (
                            <Typography variant="body2">
                              En kısa: {stats.shortestRetrograde.duration} gün
                            </Typography>
                          )}
                        </AccordionDetails>
                      </Accordion>
                    ))}
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Info Panel */}
      <Paper sx={{ p: 3, mt: 3 }}>
        <Alert severity="info">
          <Typography variant="subtitle2" gutterBottom>
            🌌 Retrograde Hareket Nedir?
          </Typography>
          <Typography variant="body2">
            Retrograde hareket, bir gezegenin Dünya'dan bakıldığında geriye doğru hareket ettiği görünümüdür. 
            Bu optik bir illüzyondur ve gezegenlerin yörüngelerindeki hız farklılıklarından kaynaklanır. 
            Astrolojide, retrograde dönemler genellikle yavaşlama, gözden geçirme ve iç gözlem zamanları olarak değerlendirilir.
          </Typography>
        </Alert>
      </Paper>
    </Box>
  );
};

export default RetroPage;
