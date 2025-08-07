import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Box,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  Chip,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  CircularProgress,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider
} from '@mui/material';
import {
  ExpandMore,
  Stars,
  Psychology,
  Today,
  CalendarMonth,
  TrendingUp,
  Warning,
  LightbulbOutlined,
  FavoriteRounded,
  LocalFlorist
} from '@mui/icons-material';
import api from '../services/api';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`fortune-tabpanel-${index}`}
      aria-labelledby={`fortune-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

const FortunePage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [birthDate, setBirthDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Fortune data states
  const [dailyFortune, setDailyFortune] = useState(null);
  const [retrogradeReading, setRetrogradeReading] = useState(null);
  const [personalizedReading, setPersonalizedReading] = useState(null);
  const [zodiacSign, setZodiacSign] = useState(null);

  // Load daily fortune on mount
  useEffect(() => {
    loadDailyFortune();
    loadRetrogradeReading();
  }, []);

  const loadDailyFortune = async () => {
    try {
      setLoading(true);
      const response = await api.get('/fortune/daily');
      setDailyFortune(response.data.data);
    } catch (err) {
      setError('Günlük fal yüklenirken bir hata oluştu');
      console.error('Daily fortune error:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadRetrogradeReading = async () => {
    try {
      const response = await api.get('/fortune/retrograde');
      setRetrogradeReading(response.data.data);
    } catch (err) {
      console.error('Retrograde reading error:', err);
    }
  };

  const loadPersonalizedReading = async () => {
    if (!birthDate) {
      setError('Lütfen doğum tarihinizi girin');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      // Get zodiac sign
      const zodiacResponse = await api.get(`/fortune/zodiac?birthDate=${birthDate}`);
      setZodiacSign(zodiacResponse.data.data);
      
      // Get personalized reading
      const personalizedResponse = await api.get(`/fortune/personalized?birthDate=${birthDate}`);
      setPersonalizedReading(personalizedResponse.data.data);
      
    } catch (err) {
      setError('Kişisel fal yüklenirken bir hata oluştu');
      console.error('Personalized reading error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('tr-TR');
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box textAlign="center" mb={4}>
        <Typography variant="h3" component="h1" gutterBottom sx={{ 
          background: 'linear-gradient(45deg, #9c27b0, #673ab7)',
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          color: 'transparent',
          fontWeight: 'bold'
        }}>
          ✨ Astroloji & Fal Merkezi ✨
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Gezegen hareketlerine göre kişisel yorumlarınız
        </Typography>
      </Box>

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange} variant="fullWidth">
          <Tab icon={<Today />} label="Günlük Fal" />
          <Tab icon={<TrendingUp />} label="Retrograd Durumu" />
          <Tab icon={<Psychology />} label="Kişisel Fal" />
        </Tabs>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Daily Fortune Tab */}
      <TabPanel value={activeTab} index={0}>
        <Grid container spacing={3}>
          {dailyFortune && (
            <>
              <Grid item xs={12} md={6}>
                <Card sx={{ height: '100%', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                  <CardContent sx={{ color: 'white' }}>
                    <Box display="flex" alignItems="center" mb={2}>
                      <Stars sx={{ mr: 1 }} />
                      <Typography variant="h5">
                        {dailyFortune.day} - {dailyFortune.date}
                      </Typography>
                    </Box>
                    <Typography variant="h6" gutterBottom>
                      Günün Yöneticisi: {dailyFortune.ruler}
                    </Typography>
                    <Typography variant="body1" paragraph>
                      <strong>Enerji:</strong> {dailyFortune.energy}
                    </Typography>
                    <Typography variant="body1" paragraph>
                      <strong>Ruh Hali:</strong> {dailyFortune.mood}
                    </Typography>
                    <Typography variant="body1">
                      <strong>Öneri:</strong> {dailyFortune.advice}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      🍀 Bugünün Şanslı Unsurları
                    </Typography>
                    <Box mb={2}>
                      <Chip 
                        label={`Renk: ${dailyFortune.lucky.color}`} 
                        sx={{ mr: 1, mb: 1, backgroundColor: dailyFortune.lucky.color.toLowerCase(), color: 'white' }}
                      />
                      <Chip label={`Sayı: ${dailyFortune.lucky.number}`} sx={{ mr: 1, mb: 1 }} />
                      <Chip label={`Taş: ${dailyFortune.lucky.stone}`} sx={{ mr: 1, mb: 1 }} />
                    </Box>
                    
                    <Box textAlign="center" mt={3}>
                      <Typography variant="h2" sx={{ fontSize: '4rem', mb: 2 }}>
                        {dailyFortune.lucky.number}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Bugünün şanslı sayısı
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </>
          )}
          
          {loading && (
            <Grid item xs={12}>
              <Box display="flex" justifyContent="center">
                <CircularProgress />
              </Box>
            </Grid>
          )}
        </Grid>
      </TabPanel>

      {/* Retrograde Tab */}
      <TabPanel value={activeTab} index={1}>
        {retrogradeReading && (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Alert severity="info" sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  📡 Mevcut Durum
                </Typography>
                <Typography>
                  {retrogradeReading.reading.general}
                </Typography>
              </Alert>
            </Grid>

            {/* Retrograde Planets */}
            <Grid item xs={12} md={8}>
              <Typography variant="h6" gutterBottom>
                🔄 Retrograd Gezegenler ve Etkileri
              </Typography>
              {retrogradeReading.reading.specific.map((planet, index) => (
                <Accordion key={index} sx={{ mb: 1 }}>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    <Typography variant="h6">
                      {planet.planet} Retrograd
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
                      {planet.startDate} - {planet.endDate}
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Typography paragraph>
                      {planet.effect}
                    </Typography>
                    <Box>
                      <Typography variant="subtitle2" gutterBottom>
                        Anahtar Kelimeler:
                      </Typography>
                      {planet.keywords.map((keyword, i) => (
                        <Chip key={i} label={keyword} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                      ))}
                    </Box>
                  </AccordionDetails>
                </Accordion>
              ))}
            </Grid>

            {/* Lucky Days */}
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    🌟 Şanslı Günler
                  </Typography>
                  <List dense>
                    {retrogradeReading.reading.luckyDays.map((day, index) => (
                      <React.Fragment key={index}>
                        <ListItem>
                          <ListItemIcon>
                            <LocalFlorist color="primary" />
                          </ListItemIcon>
                          <ListItemText
                            primary={`${day.day} - ${day.date}`}
                            secondary={`${day.ruler}: ${day.recommendation}`}
                          />
                        </ListItem>
                        {index < retrogradeReading.reading.luckyDays.length - 1 && <Divider />}
                      </React.Fragment>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </Grid>

            {/* Advice & Warnings */}
            <Grid item xs={12}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent>
                      <Box display="flex" alignItems="center" mb={2}>
                        <LightbulbOutlined color="primary" sx={{ mr: 1 }} />
                        <Typography variant="h6">
                          Genel Tavsiyeler
                        </Typography>
                      </Box>
                      <Typography variant="body2">
                        {retrogradeReading.reading.advice}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                
                {retrogradeReading.reading.warnings.length > 0 && (
                  <Grid item xs={12} md={6}>
                    <Card sx={{ height: '100%' }}>
                      <CardContent>
                        <Box display="flex" alignItems="center" mb={2}>
                          <Warning color="warning" sx={{ mr: 1 }} />
                          <Typography variant="h6">
                            Dikkat Edilmesi Gerekenler
                          </Typography>
                        </Box>
                        <List dense>
                          {retrogradeReading.reading.warnings.map((warning, index) => (
                            <ListItem key={index}>
                              <ListItemText primary={warning} />
                            </ListItem>
                          ))}
                        </List>
                      </CardContent>
                    </Card>
                  </Grid>
                )}
              </Grid>
            </Grid>
          </Grid>
        )}
      </TabPanel>

      {/* Personalized Tab */}
      <TabPanel value={activeTab} index={2}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                🎂 Doğum Tarihinizi Girin
              </Typography>
              <Box display="flex" gap={2} alignItems="center">
                <TextField
                  type="date"
                  label="Doğum Tarihi"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  sx={{ minWidth: 200 }}
                />
                <Button 
                  variant="contained" 
                  onClick={loadPersonalizedReading}
                  disabled={loading || !birthDate}
                  startIcon={loading ? <CircularProgress size={20} /> : <Psychology />}
                >
                  Kişisel Falımı Gör
                </Button>
              </Box>
            </Paper>
          </Grid>

          {zodiacSign && (
            <Grid item xs={12} md={4}>
              <Card sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
                <CardContent sx={{ color: 'white', textAlign: 'center' }}>
                  <Typography variant="h4" gutterBottom>
                    ♉
                  </Typography>
                  <Typography variant="h5" gutterBottom>
                    {zodiacSign.name}
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    Element: {zodiacSign.element}
                  </Typography>
                  <Typography variant="body1">
                    Yönetici Gezegen: {zodiacSign.planet}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          )}

          {personalizedReading && (
            <>
              <Grid item xs={12} md={8}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      💫 Kişisel Mesajınız
                    </Typography>
                    <Typography variant="body1" paragraph>
                      {personalizedReading.retrograde.personalizedMessage}
                    </Typography>
                    
                    <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                      📋 Bugünkü Öneriler
                    </Typography>
                    <List>
                      {personalizedReading.recommendations.map((rec, index) => (
                        <ListItem key={index}>
                          <ListItemIcon>
                            <FavoriteRounded color="primary" />
                          </ListItemIcon>
                          <ListItemText primary={rec} />
                        </ListItem>
                      ))}
                    </List>
                  </CardContent>
                </Card>
              </Grid>
            </>
          )}
        </Grid>
      </TabPanel>

      {loading && (
        <Box display="flex" justifyContent="center" mt={3}>
          <CircularProgress />
        </Box>
      )}
    </Container>
  );
};

export default FortunePage;
