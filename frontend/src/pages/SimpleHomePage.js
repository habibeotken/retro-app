import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  Box,
  Chip,
  Alert,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  Divider
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import WarningIcon from '@mui/icons-material/Warning';
import InfoIcon from '@mui/icons-material/Info';
import axios from 'axios';

const SimpleHomePage = () => {
  const [currentRetrogrades, setCurrentRetrogrades] = useState([]);
  const [upcomingRetrogrades, setUpcomingRetrogrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [currentResponse, upcomingResponse] = await Promise.all([
        axios.get('http://localhost:5000/api/simple/current'),
        axios.get('http://localhost:5000/api/simple/upcoming')
      ]);

      setCurrentRetrogrades(currentResponse.data.data);
      setUpcomingRetrogrades(upcomingResponse.data.data);
    } catch (err) {
      setError('Veriler yüklenirken bir hata oluştu');
      console.error('API Hatası:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Başlık */}
      <Box textAlign="center" mb={4}>
        <Box 
          sx={{ 
            background: 'linear-gradient(45deg, #667eea, #764ba2)',
            borderRadius: '20px',
            p: 4,
            mb: 3,
            color: 'white',
            boxShadow: '0 20px 40px rgba(102, 126, 234, 0.3)'
          }}
        >
          <Typography variant="h2" component="h1" gutterBottom sx={{ 
            fontWeight: 'bold',
            textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
          }}>
            🌌 Retrograd Gezegen Takibi
          </Typography>
          <Typography variant="h5" sx={{ opacity: 0.9 }}>
            Gezegenlerin geri hareketi ve burçlar üzerindeki etkileri
          </Typography>
        </Box>
      </Box>

      {/* Genel Durum */}
      <Box mb={4}>
        <Alert 
          severity={currentRetrogrades.activeRetrogrades?.length > 0 ? "warning" : "success"}
          icon={currentRetrogrades.activeRetrogrades?.length > 0 ? <WarningIcon /> : <InfoIcon />}
          sx={{ fontSize: '1.1rem' }}
        >
          {currentRetrogrades.message}
        </Alert>
      </Box>

      <Grid container spacing={4}>
        {/* Şu Anki Retrogradlar */}
        <Grid item xs={12} md={6}>
          <Card 
            elevation={0}
            sx={{ 
              background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)',
              color: 'white',
              height: '100%',
              borderRadius: '15px'
            }}
          >
            <CardContent>
              <Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: 'bold' }}>
                🔄 Aktif Retrogradlar
              </Typography>
              
              {currentRetrogrades.activeRetrogrades?.length === 0 ? (
                <Box 
                  sx={{ 
                    textAlign: 'center', 
                    p: 3,
                    background: 'rgba(255,255,255,0.1)',
                    borderRadius: '10px'
                  }}
                >
                  <Typography sx={{ fontSize: '1.2rem' }}>
                    Şu anda hiçbir gezegen retrograd değil! ✨
                  </Typography>
                </Box>
              ) : (
                currentRetrogrades.activeRetrogrades?.map((retro, index) => (
                  <Accordion 
                    key={index} 
                    sx={{ 
                      mb: 2,
                      background: 'rgba(255,255,255,0.1)',
                      color: 'white',
                      '&:before': { display: 'none' },
                      borderRadius: '10px !important'
                    }}
                  >
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Box display="flex" alignItems="center" gap={2}>
                        <Typography variant="h6">
                          🪐 {retro.planet}
                        </Typography>
                        <Chip 
                          label="AKTIF" 
                          color="warning" 
                          size="small"
                        />
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Grid container spacing={2}>
                        <Grid item xs={12}>
                          <Typography variant="subtitle2" color="primary">
                            📅 Süre: {new Date(retro.period.start).toLocaleDateString('tr-TR')} - {new Date(retro.period.end).toLocaleDateString('tr-TR')}
                          </Typography>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="subtitle2" color="text.secondary">
                            🎯 Etki Alanları: {retro.affects}
                          </Typography>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="subtitle2">
                            ♈ Etkilediği Burçlar:
                          </Typography>
                          <Box display="flex" gap={1} mt={1}>
                            {retro.signs.map((sign, i) => (
                              <Chip key={i} label={sign} variant="outlined" size="small" />
                            ))}
                          </Box>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="subtitle2" color="success.main">
                            ✅ Ne Yapmalı:
                          </Typography>
                          <List dense>
                            {retro.effects.advice.map((advice, i) => (
                              <ListItem key={i}>
                                <ListItemText primary={`• ${advice}`} />
                              </ListItem>
                            ))}
                          </List>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="subtitle2" color="error.main">
                            ⚠️ Dikkat Edilmesi Gerekenler:
                          </Typography>
                          <List dense>
                            {retro.effects.negative.map((negative, i) => (
                              <ListItem key={i}>
                                <ListItemText primary={`• ${negative}`} />
                              </ListItem>
                            ))}
                          </List>
                        </Grid>
                      </Grid>
                    </AccordionDetails>
                  </Accordion>
                ))
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Yaklaşan Retrogradlar */}
        <Grid item xs={12} md={6}>
          <Card 
            elevation={0}
            sx={{ 
              background: 'linear-gradient(135deg, #4ecdc4 0%, #44a08d 100%)',
              color: 'white',
              height: '100%',
              borderRadius: '15px'
            }}
          >
            <CardContent>
              <Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: 'bold' }}>
                📅 Yaklaşan Retrogradlar
              </Typography>
              
              {upcomingRetrogrades.upcomingRetrogrades?.length === 0 ? (
                <Box 
                  sx={{ 
                    textAlign: 'center', 
                    p: 3,
                    background: 'rgba(255,255,255,0.1)',
                    borderRadius: '10px'
                  }}
                >
                  <Typography sx={{ fontSize: '1.2rem' }}>
                    Yakın zamanda retrograd başlayacak gezegen yok.
                  </Typography>
                </Box>
              ) : (
                upcomingRetrogrades.upcomingRetrogrades?.map((retro, index) => (
                  <Card 
                    key={index} 
                    variant="outlined" 
                    sx={{ 
                      mb: 2,
                      background: 'rgba(255,255,255,0.1)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      color: 'white',
                      borderRadius: '10px'
                    }}
                  >
                    <CardContent>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                        <Typography variant="h6">
                          🪐 {retro.planet}
                        </Typography>
                        <Chip 
                          label={`${retro.daysUntil} gün sonra`} 
                          color="info" 
                          size="small"
                        />
                      </Box>
                      
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        📅 {new Date(retro.period.start).toLocaleDateString('tr-TR')} - {new Date(retro.period.end).toLocaleDateString('tr-TR')}
                      </Typography>
                      
                      <Typography variant="body2" gutterBottom>
                        🎯 {retro.affects}
                      </Typography>
                      
                      <Divider sx={{ my: 1 }} />
                      
                      <Typography variant="subtitle2" color="primary">
                        Hazırlık Tavsiyeleri:
                      </Typography>
                      <List dense>
                        {retro.advice.slice(0, 2).map((advice, i) => (
                          <ListItem key={i}>
                            <ListItemText 
                              primary={`• ${advice}`}
                              primaryTypographyProps={{ variant: 'body2' }}
                            />
                          </ListItem>
                        ))}
                      </List>
                    </CardContent>
                  </Card>
                ))
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Genel Bilgiler */}
      <Box mt={4}>
        <Card 
          elevation={0}
          sx={{ 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            borderRadius: '15px'
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', textAlign: 'center' }}>
              ℹ️ Retrograd Nedir?
            </Typography>
            <Box 
              sx={{ 
                background: 'rgba(255,255,255,0.1)',
                borderRadius: '10px',
                p: 3,
                mb: 3
              }}
            >
              <Typography paragraph sx={{ fontSize: '1.1rem', lineHeight: 1.7 }}>
                Retrograd, gezegenlerin Dünya'dan bakıldığında geriye doğru hareket ediyor gibi görünmesi durumudur. 
                Bu optik bir illüzyondur, ancak astrolojide çok önemli etkiler yaratır.
              </Typography>
            </Box>
            <Typography variant="h6" gutterBottom>
              Genel Kurallar:
            </Typography>
            <List>
              <ListItem>
                <ListItemText primary="• Retrograd dönemlerde yeni başlangıçlar yapmak yerine mevcut işleri gözden geçirin" />
              </ListItem>
              <ListItem>
                <ListItemText primary="• Geçmişle ilgili konular ön plana çıkar" />
              </ListItem>
              <ListItem>
                <ListItemText primary="• Sabırlı olun, bu dönemler geçicidir" />
              </ListItem>
              <ListItem>
                <ListItemText primary="• İç gözlem ve kişisel gelişim için ideal zaman" />
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};

export default SimpleHomePage;
