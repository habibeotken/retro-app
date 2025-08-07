import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  Box,
  Button,
  Alert,
  Chip,
  List,
  ListItem,
  ListItemText,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import axios from 'axios';

const zodiacSigns = [
  'Koç', 'Boğa', 'İkizler', 'Yengeç', 'Aslan', 'Başak',
  'Terazi', 'Akrep', 'Yay', 'Oğlak', 'Kova', 'Balık'
];

const ZodiacPage = () => {
  const [selectedSign, setSelectedSign] = useState('');
  const [signData, setSignData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignSelect = async (signName) => {
    try {
      setLoading(true);
      setError('');
      setSelectedSign(signName);
      
      const response = await axios.get(`http://localhost:5000/api/simple/sign/${signName}`);
      setSignData(response.data.data);
    } catch (err) {
      setError('Burç bilgileri yüklenirken hata oluştu');
      console.error('API Hatası:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box textAlign="center" mb={4}>
        <Box 
          sx={{ 
            background: 'linear-gradient(45deg, #f093fb, #f5576c)',
            borderRadius: '20px',
            p: 4,
            mb: 3,
            color: 'white',
            boxShadow: '0 20px 40px rgba(240, 147, 251, 0.3)'
          }}
        >
          <Typography variant="h2" component="h1" gutterBottom sx={{ 
            fontWeight: 'bold',
            textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
          }}>
            ♈ Burç Bazlı Retrograd Etkileri
          </Typography>
          <Typography variant="h5" sx={{ opacity: 0.9 }}>
            Burcunuzu seçin, sizin için hangi retrograd dönemlerinin önemli olduğunu öğrenin
          </Typography>
        </Box>
      </Box>

      {/* Burç Seçici */}
      <Box mb={4}>
        <FormControl fullWidth>
          <InputLabel>Burcunuzu Seçin</InputLabel>
          <Select
            value={selectedSign}
            label="Burcunuzu Seçin"
            onChange={(e) => handleSignSelect(e.target.value)}
          >
            {zodiacSigns.map((sign) => (
              <MenuItem key={sign} value={sign}>
                {sign}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Burç Butonları */}
      <Grid container spacing={2} mb={4}>
        {zodiacSigns.map((sign) => (
          <Grid item xs={6} sm={4} md={3} lg={2} key={sign}>
            <Button
              fullWidth
              variant={selectedSign === sign ? "contained" : "outlined"}
              onClick={() => handleSignSelect(sign)}
              disabled={loading}
              sx={{
                py: 2,
                fontSize: '1rem',
                fontWeight: 'bold',
                borderRadius: '15px',
                background: selectedSign === sign 
                  ? 'linear-gradient(45deg, #667eea, #764ba2)' 
                  : 'transparent',
                border: selectedSign === sign 
                  ? 'none' 
                  : '2px solid #667eea',
                color: selectedSign === sign ? 'white' : '#667eea',
                '&:hover': {
                  background: selectedSign === sign 
                    ? 'linear-gradient(45deg, #667eea, #764ba2)' 
                    : 'rgba(102, 126, 234, 0.1)',
                  transform: 'scale(1.05)'
                },
                transition: 'all 0.3s ease'
              }}
            >
              {sign}
            </Button>
          </Grid>
        ))}
      </Grid>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Burç Bilgileri */}
      {signData && (
        <Grid container spacing={4}>
          {/* Burç Genel Bilgiler */}
          <Grid item xs={12} md={4}>
            <Card elevation={3}>
              <CardContent>
                <Typography variant="h5" gutterBottom>
                  ♈ {signData.sign.name} Burcu
                </Typography>
                <List>
                  <ListItem>
                    <ListItemText 
                      primary="📅 Tarih Aralığı" 
                      secondary={signData.sign.dates}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText 
                      primary="🌟 Element" 
                      secondary={signData.sign.element}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText 
                      primary="🪐 Yönetici Gezegen" 
                      secondary={signData.sign.planet}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText 
                      primary="✨ Özellikler" 
                      secondary={signData.sign.traits}
                    />
                  </ListItem>
                </List>
                
                {signData.advice && signData.advice.length > 0 && (
                  <Box mt={2}>
                    <Typography variant="h6" color="primary">
                      💡 Size Özel Tavsiye
                    </Typography>
                    {signData.advice.map((advice, index) => (
                      <Alert key={index} severity="info" sx={{ mt: 1 }}>
                        {advice}
                      </Alert>
                    ))}
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Retrograd Etkileri */}
          <Grid item xs={12} md={8}>
            <Card elevation={3}>
              <CardContent>
                <Typography variant="h5" gutterBottom>
                  🔄 Sizin İçin Önemli Retrograd Dönemler
                </Typography>
                
                {signData.retrogrades.length === 0 ? (
                  <Alert severity="success">
                    Harika! Şu anda burcunuzu doğrudan etkileyen aktif bir retrograd yok.
                  </Alert>
                ) : (
                  signData.retrogrades.map((retro, index) => (
                    <Card key={index} variant="outlined" sx={{ mb: 3 }}>
                      <CardContent>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                          <Typography variant="h6">
                            🪐 {retro.planet}
                          </Typography>
                          <Box display="flex" gap={1}>
                            <Chip 
                              label={retro.isActive ? "AKTİF" : "YAKINDA"} 
                              color={retro.isActive ? "error" : "warning"}
                              size="small"
                            />
                            <Chip 
                              label={retro.connection} 
                              variant="outlined"
                              size="small"
                            />
                          </Box>
                        </Box>

                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          📅 {new Date(retro.period.start).toLocaleDateString('tr-TR')} - 
                          {new Date(retro.period.end).toLocaleDateString('tr-TR')}
                          {!retro.isActive && ` (${retro.daysUntil} gün sonra)`}
                        </Typography>

                        <Typography variant="body2" gutterBottom>
                          🎯 <strong>Etki Alanları:</strong> {retro.affects}
                        </Typography>

                        <Grid container spacing={2} mt={1}>
                          <Grid item xs={12} md={6}>
                            <Typography variant="subtitle2" color="success.main">
                              ✅ Olumlu Etkiler:
                            </Typography>
                            <List dense>
                              {retro.effects.positive.map((positive, i) => (
                                <ListItem key={i}>
                                  <ListItemText 
                                    primary={`• ${positive}`}
                                    primaryTypographyProps={{ variant: 'body2' }}
                                  />
                                </ListItem>
                              ))}
                            </List>
                          </Grid>

                          <Grid item xs={12} md={6}>
                            <Typography variant="subtitle2" color="error.main">
                              ⚠️ Dikkat Edilecekler:
                            </Typography>
                            <List dense>
                              {retro.effects.negative.map((negative, i) => (
                                <ListItem key={i}>
                                  <ListItemText 
                                    primary={`• ${negative}`}
                                    primaryTypographyProps={{ variant: 'body2' }}
                                  />
                                </ListItem>
                              ))}
                            </List>
                          </Grid>

                          <Grid item xs={12}>
                            <Typography variant="subtitle2" color="primary">
                              💡 Tavsiyeler:
                            </Typography>
                            <List dense>
                              {retro.effects.advice.map((advice, i) => (
                                <ListItem key={i}>
                                  <ListItemText 
                                    primary={`• ${advice}`}
                                    primaryTypographyProps={{ variant: 'body2' }}
                                  />
                                </ListItem>
                              ))}
                            </List>
                          </Grid>
                        </Grid>
                      </CardContent>
                    </Card>
                  ))
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Genel Açıklama */}
      {!signData && (
        <Card elevation={2}>
          <CardContent>
            <Typography variant="h5" gutterBottom>
              🌟 Burç Bazlı Retrograd Takibi
            </Typography>
            <Typography paragraph>
              Her burç, farklı gezegenlerden farklı şekilde etkilenir. Burcunuzu seçerek:
            </Typography>
            <List>
              <ListItem>
                <ListItemText primary="• Hangi retrograd dönemlerinin sizi doğrudan etkilediğini öğrenin" />
              </ListItem>
              <ListItem>
                <ListItemText primary="• Burcunuza özel tavsiyeler alın" />
              </ListItem>
              <ListItem>
                <ListItemText primary="• Yönetici gezegeninizin durumunu takip edin" />
              </ListItem>
              <ListItem>
                <ListItemText primary="• Size uygun hareket planları geliştirin" />
              </ListItem>
            </List>
          </CardContent>
        </Card>
      )}
    </Container>
  );
};

export default ZodiacPage;
