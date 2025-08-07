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
  Avatar,
} from '@mui/material';
import {
  Public,
  Speed,
  TrendingUp,
  TrendingDown,
  Refresh,
} from '@mui/icons-material';
import { planetService, utils } from '../services/api';

const PlanetsPage = () => {
  const [planets, setPlanets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [sortBy, setSortBy] = useState('name');

  useEffect(() => {
    loadPlanetsData();
  }, [selectedDate]);

  const loadPlanetsData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const location = await utils.getUserLocation();
      const data = await planetService.getAllPlanets(selectedDate, location.latitude, location.longitude);
      setPlanets(data.data.planets || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const sortPlanets = (planets, sortBy) => {
    return [...planets].sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'speed':
          return Math.abs(b.speed) - Math.abs(a.speed);
        case 'retrograde':
          return b.isRetrograde - a.isRetrograde;
        default:
          return 0;
      }
    });
  };

  const getPlanetColor = (planetName) => {
    const colors = {
      Sun: '#FFD700',
      Moon: '#C0C0C0',
      Mercury: '#FFA500',
      Venus: '#FFC0CB',
      Mars: '#FF0000',
      Jupiter: '#FFA500',
      Saturn: '#DAA520',
      Uranus: '#00CED1',
      Neptune: '#0000FF',
      Pluto: '#800080',
    };
    return colors[planetName] || '#888888';
  };

  const PlanetCard = ({ planet }) => (
    <Card 
      sx={{ 
        height: '100%',
        background: planet.isRetrograde 
          ? 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)'
          : 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)',
        color: 'white',
        position: 'relative',
        overflow: 'visible'
      }}
    >
      <CardContent>
        <Box display="flex" alignItems="center" mb={2}>
          <Avatar 
            sx={{ 
              bgcolor: getPlanetColor(planet.name),
              mr: 2,
              width: 50,
              height: 50,
              fontSize: '1.5rem'
            }}
          >
            {planet.name.charAt(0)}
          </Avatar>
          <Box>
            <Typography variant="h6" component="div">
              {planet.name}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              {planet.sign}
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ bgcolor: 'rgba(255,255,255,0.3)', mb: 2 }} />

        <Box mb={2}>
          <Typography variant="body2" sx={{ opacity: 0.9, mb: 1 }}>
            Pozisyon: {planet.position}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9, mb: 1 }}>
            Derece: {planet.degree.toFixed(2)}°
          </Typography>
        </Box>

        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Box display="flex" alignItems="center">
            {planet.speed >= 0 ? (
              <TrendingUp sx={{ mr: 1 }} />
            ) : (
              <TrendingDown sx={{ mr: 1 }} />
            )}
            <Typography variant="body2">
              {Math.abs(planet.speed).toFixed(2)}°/gün
            </Typography>
          </Box>
          
          <Chip
            label={planet.isRetrograde ? 'RETROGRADE' : 'DIRECT'}
            size="small"
            sx={{ 
              bgcolor: planet.isRetrograde ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)',
              color: 'white',
              fontWeight: 'bold'
            }}
          />
        </Box>

        {planet.analysis && (
          <Box>
            <Typography variant="caption" display="block" sx={{ opacity: 0.8 }}>
              Hareket: {planet.analysis.speedClassification}
            </Typography>
            <Typography variant="caption" display="block" sx={{ opacity: 0.8 }}>
              Burç Yöneticisi: {planet.analysis.signRuler}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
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

  const sortedPlanets = sortPlanets(planets, sortBy);
  const retrogradePlanets = planets.filter(p => p.isRetrograde);

  return (
    <Box>
      {/* Header */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          <Public sx={{ mr: 2, verticalAlign: 'middle' }} />
          Gezegen Pozisyonları
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Seçilen tarih için tüm gezegenlerin pozisyonları ve retrograde durumları
        </Typography>
      </Paper>

      {error && (
        <Alert 
          severity="error" 
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small" onClick={loadPlanetsData}>
              Tekrar Dene
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* Controls */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              label="Tarih Seçin"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              fullWidth
              InputLabelProps={{
                shrink: true,
              }}
            />
          </Grid>
          
          <Grid item xs={12} sm={6} md={4}>
            <FormControl fullWidth>
              <InputLabel>Sıralama</InputLabel>
              <Select
                value={sortBy}
                label="Sıralama"
                onChange={(e) => setSortBy(e.target.value)}
              >
                <MenuItem value="name">İsme Göre</MenuItem>
                <MenuItem value="speed">Hıza Göre</MenuItem>
                <MenuItem value="retrograde">Retrograde Durumuna Göre</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={12} md={4}>
            <Button
              variant="contained"
              fullWidth
              startIcon={<Refresh />}
              onClick={loadPlanetsData}
              disabled={loading}
            >
              Verileri Yenile
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Summary */}
      {planets.length > 0 && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Özet Bilgiler
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}>
              <Box textAlign="center">
                <Typography variant="h4" color="primary">
                  {planets.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Toplam Gezegen
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Box textAlign="center">
                <Typography variant="h4" color="error">
                  {retrogradePlanets.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Retrograde
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Box textAlign="center">
                <Typography variant="h4" color="success.main">
                  {planets.length - retrogradePlanets.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Direct Hareket
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Box textAlign="center">
                <Typography variant="h4" color="secondary">
                  {new Date(selectedDate).toLocaleDateString('tr-TR')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Seçilen Tarih
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Paper>
      )}

      {/* Planet Cards */}
      <Grid container spacing={3}>
        {sortedPlanets.map((planet) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={planet.name}>
            <PlanetCard planet={planet} />
          </Grid>
        ))}
      </Grid>

      {/* Data Source Info */}
      <Paper sx={{ p: 3, mt: 3 }}>
        <Alert severity="info">
          <Typography variant="subtitle2" gutterBottom>
            📡 Veri Kaynağı Bilgisi
          </Typography>
          <Typography variant="body2">
            Gezegen pozisyonları astroloji API'lerinden gerçek zamanlı olarak alınmaktadır. 
            Retrograde durumları gezegenin hareket hızına göre belirlenmektedir (negatif hız = retrograde).
            Koordinatlar: {selectedDate} tarihi için hesaplanmıştır.
          </Typography>
        </Alert>
      </Paper>
    </Box>
  );
};

export default PlanetsPage;
