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
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  LinearProgress,
} from '@mui/material';
import {
  Public,
  RotateLeft,
  DateRange,
  TrendingUp,
  Warning,
  Schedule,
  Info,
} from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { retroService, utils } from '../services/api';

const HomePage = () => {
  const [currentRetrograde, setCurrentRetrograde] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [upcomingEvents, setUpcomingEvents] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get user location
      const location = await utils.getUserLocation();
      
      // Get current retrograde data
      const retroData = await retroService.getCurrentRetrograde(
        null, 
        location.latitude, 
        location.longitude
      );
      setCurrentRetrograde(retroData);

      // Get upcoming forecast
      const forecastData = await retroService.getForecast(null, 30, [
        'mercury', 'venus', 'mars', 'jupiter', 'saturn'
      ]);
      setUpcomingEvents(forecastData.data.upcomingRetrogrades.slice(0, 5));

    } catch (err) {
      console.error('Dashboard data loading error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const RetrogradeCard = ({ planet }) => (
    <Card 
      sx={{ 
        background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)',
        color: 'white',
        mb: 1
      }}
    >
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6" component="div">
            {planet.name}
          </Typography>
          <Chip
            label={`${Math.abs(planet.speed).toFixed(2)}°/gün`}
            size="small"
            sx={{ 
              bgcolor: 'rgba(255,255,255,0.2)',
              color: 'white',
              fontWeight: 'bold'
            }}
          />
        </Box>
        <Typography variant="body2" sx={{ mt: 1, opacity: 0.9 }}>
          {planet.position} • {planet.analysis?.speedClassification} hareket
        </Typography>
      </CardContent>
    </Card>
  );

  const UpcomingEventItem = ({ event, index }) => (
    <ListItem
      sx={{
        bgcolor: index % 2 === 0 ? 'action.hover' : 'transparent',
        borderRadius: 1,
        mb: 0.5
      }}
    >
      <ListItemIcon>
        <RotateLeft color="secondary" />
      </ListItemIcon>
      <ListItemText
        primary={
          <Typography variant="subtitle2" component="span" sx={{ textTransform: 'capitalize' }}>
            {event.planet} Retrograde
          </Typography>
        }
        secondary={
          <Typography variant="body2" color="text.secondary">
            {new Date(event.startDate).toLocaleDateString('tr-TR')} - {event.duration} gün
          </Typography>
        }
      />
    </ListItem>
  );

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <Box textAlign="center">
          <CircularProgress size={60} />
          <Typography variant="h6" sx={{ mt: 2 }}>
            Gezegen verileri yükleniyor...
          </Typography>
        </Box>
      </Box>
    );
  }

  if (error) {
    return (
      <Alert 
        severity="error" 
        action={
          <Button color="inherit" size="small" onClick={loadDashboardData}>
            Tekrar Dene
          </Button>
        }
      >
        {error}
      </Alert>
    );
  }

  const retroPlanets = currentRetrograde?.data?.retrogradePlanets || [];
  const summary = currentRetrograde?.data?.summary || {};

  return (
    <Box>
      {/* Header */}
      <Paper 
        sx={{ 
          p: 4, 
          mb: 4, 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          textAlign: 'center'
        }}
      >
        <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
          🪐 Retro Planet Tracker
        </Typography>
        <Typography variant="h6" sx={{ opacity: 0.9, mb: 2 }}>
          NASA JPL Horizons ve Astroloji API'leri ile güncel gezegen takibi
        </Typography>
        <Typography variant="body1" sx={{ opacity: 0.8 }}>
          Güneş Sistemi gezegenlerinin retrograde hareketlerini gerçek zamanlı olarak izleyin
        </Typography>
      </Paper>

      <Grid container spacing={3}>
        {/* Current Retrograde Status */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <RotateLeft color="primary" sx={{ mr: 1 }} />
                <Typography variant="h5" component="h2">
                  Mevcut Retrograde Durumu
                </Typography>
              </Box>

              {retroPlanets.length > 0 ? (
                <>
                  <Alert severity="warning" sx={{ mb: 2 }}>
                    <strong>{retroPlanets.length}</strong> gezegen şu anda retrograde halde!
                  </Alert>
                  
                  {retroPlanets.map((planet, index) => (
                    <RetrogradeCard key={index} planet={planet} />
                  ))}

                  {summary.strongestRetrograde && (
                    <Box sx={{ mt: 2, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
                      <Typography variant="subtitle2" color="primary">
                        En Güçlü Retrograde:
                      </Typography>
                      <Typography variant="body2">
                        {summary.strongestRetrograde.name} ({Math.abs(summary.strongestRetrograde.speed).toFixed(2)}°/gün)
                      </Typography>
                    </Box>
                  )}
                </>
              ) : (
                <Alert severity="success">
                  <strong>Harika!</strong> Şu anda hiçbir gezegen retrograde değil.
                </Alert>
              )}

              <Button
                component={Link}
                to="/retro"
                variant="contained"
                fullWidth
                sx={{ mt: 2 }}
                endIcon={<TrendingUp />}
              >
                Detaylı Retrograde Analizi
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Upcoming Events */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <Schedule color="secondary" sx={{ mr: 1 }} />
                <Typography variant="h5" component="h2">
                  Yaklaşan Retrograde Olayları
                </Typography>
              </Box>

              {upcomingEvents.length > 0 ? (
                <List sx={{ p: 0 }}>
                  {upcomingEvents.map((event, index) => (
                    <UpcomingEventItem key={index} event={event} index={index} />
                  ))}
                </List>
              ) : (
                <Alert severity="info">
                  Yakın zamanda retrograde olayı beklenmemektedir.
                </Alert>
              )}

              <Button
                component={Link}
                to="/calendar"
                variant="outlined"
                fullWidth
                sx={{ mt: 2 }}
                endIcon={<DateRange />}
              >
                Tam Takvimi Görüntüle
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h5" component="h2" gutterBottom>
                Hızlı Erişim
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <Button
                    component={Link}
                    to="/planets"
                    variant="outlined"
                    fullWidth
                    startIcon={<Public />}
                    sx={{ p: 2 }}
                  >
                    <Box textAlign="center">
                      <Typography variant="subtitle1">Tüm Gezegenler</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Anlık pozisyonlar
                      </Typography>
                    </Box>
                  </Button>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Button
                    component={Link}
                    to="/retro"
                    variant="outlined"
                    fullWidth
                    startIcon={<RotateLeft />}
                    sx={{ p: 2 }}
                  >
                    <Box textAlign="center">
                      <Typography variant="subtitle1">Retrograde Analizi</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Detaylı inceleme
                      </Typography>
                    </Box>
                  </Button>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Button
                    component={Link}
                    to="/calendar"
                    variant="outlined"
                    fullWidth
                    startIcon={<DateRange />}
                    sx={{ p: 2 }}
                  >
                    <Box textAlign="center">
                      <Typography variant="subtitle1">Takvim</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Yıllık planlama
                      </Typography>
                    </Box>
                  </Button>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Button
                    onClick={loadDashboardData}
                    variant="outlined"
                    fullWidth
                    startIcon={<Info />}
                    sx={{ p: 2 }}
                  >
                    <Box textAlign="center">
                      <Typography variant="subtitle1">Yenile</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Güncel veriler
                      </Typography>
                    </Box>
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Data Source Info */}
        <Grid item xs={12}>
          <Alert severity="info" sx={{ display: 'flex', alignItems: 'center' }}>
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                🛰️ Veri Kaynakları
              </Typography>
              <Typography variant="body2">
                Bu uygulama <strong>NASA JPL Horizons</strong> sisteminden alınan gerçek gezegen konum verilerini ve
                astroloji API'lerinden gelen pozisyon bilgilerini kullanmaktadır. Tüm veriler gerçek zamanlı olarak güncellenmektedir.
              </Typography>
            </Box>
          </Alert>
        </Grid>
      </Grid>
    </Box>
  );
};

export default HomePage;
