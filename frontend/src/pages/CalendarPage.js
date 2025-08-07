import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Chip,
  List,
  ListItem,
  ListItemText,
  Divider,
  Badge,
  Tooltip,
} from '@mui/material';
import {
  DateRange,
  RotateLeft,
  CalendarToday,
  EventNote,
  Timeline,
} from '@mui/icons-material';
import { retroService } from '../services/api';

const CalendarPage = () => {
  const [calendarData, setCalendarData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedPlanets, setSelectedPlanets] = useState(['mercury', 'venus', 'mars', 'jupiter', 'saturn']);

  const availablePlanets = [
    'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'
  ];

  const monthNames = [
    'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
  ];

  useEffect(() => {
    loadCalendarData();
  }, [selectedYear, selectedPlanets]);

  const loadCalendarData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await retroService.getCalendar(selectedYear, selectedPlanets);
      setCalendarData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getPlanetColor = (planetName) => {
    const colors = {
      mercury: '#FFA500',
      venus: '#FFC0CB',
      mars: '#FF0000',
      jupiter: '#FFA500',
      saturn: '#DAA520',
      uranus: '#00CED1',
      neptune: '#0000FF',
      pluto: '#800080',
    };
    return colors[planetName.toLowerCase()] || '#888888';
  };

  const MonthCard = ({ monthData }) => {
    const hasEvents = monthData.retrogradeEvents.length > 0;
    
    return (
      <Card 
        sx={{ 
          height: '100%',
          background: hasEvents 
            ? 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)'
            : 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
          position: 'relative'
        }}
      >
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6" component="div">
              {monthData.monthName}
            </Typography>
            <Badge
              badgeContent={monthData.retrogradeEvents.length}
              color="error"
              max={99}
            >
              <CalendarToday />
            </Badge>
          </Box>

          {hasEvents ? (
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {monthData.retrogradeEvents.length} retrograde olayı
              </Typography>
              
              <Box display="flex" flexWrap="wrap" gap={0.5} mb={2}>
                {monthData.activePlanets.map((planet) => (
                  <Chip
                    key={planet}
                    label={planet}
                    size="small"
                    sx={{
                      bgcolor: getPlanetColor(planet),
                      color: 'white',
                      fontSize: '0.7rem',
                      textTransform: 'capitalize'
                    }}
                  />
                ))}
              </Box>

              <List dense sx={{ p: 0 }}>
                {monthData.retrogradeEvents.slice(0, 3).map((event, index) => (
                  <ListItem key={index} sx={{ p: 0, mb: 0.5 }}>
                    <ListItemText
                      primary={
                        <Typography variant="caption" sx={{ textTransform: 'capitalize' }}>
                          {event.planet}
                        </Typography>
                      }
                      secondary={
                        <Typography variant="caption" color="text.secondary">
                          {event.duration} gün
                        </Typography>
                      }
                    />
                  </ListItem>
                ))}
                {monthData.retrogradeEvents.length > 3 && (
                  <Typography variant="caption" color="text.secondary">
                    +{monthData.retrogradeEvents.length - 3} daha...
                  </Typography>
                )}
              </List>
            </Box>
          ) : (
            <Alert severity="success" sx={{ py: 1 }}>
              <Typography variant="caption">
                Retrograde olayı yok
              </Typography>
            </Alert>
          )}
        </CardContent>
      </Card>
    );
  };

  const YearSummaryCard = () => {
    if (!calendarData?.data?.yearSummary) return null;

    const summary = calendarData.data.yearSummary;

    return (
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            {selectedYear} Yılı Özeti
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}>
              <Box textAlign="center">
                <Typography variant="h4" color="primary">
                  {summary.totalRetrogrades}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Toplam Retrograde
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={6} sm={3}>
              <Box textAlign="center">
                <Typography variant="h4" color="secondary">
                  {summary.mostActiveMonth?.monthName || 'N/A'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  En Yoğun Ay
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={6} sm={3}>
              <Box textAlign="center">
                <Typography variant="h4" color="success.main">
                  {summary.mostActiveMonth?.retrogradeEvents?.length || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Maksimum Aylık Olay
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={6} sm={3}>
              <Box textAlign="center">
                <Typography variant="h4" color="warning.main">
                  {selectedPlanets.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  İzlenen Gezegen
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <Box textAlign="center">
          <CircularProgress size={60} />
          <Typography variant="h6" sx={{ mt: 2 }}>
            Takvim verileri yükleniyor...
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          <DateRange sx={{ mr: 2, verticalAlign: 'middle' }} />
          Retrograde Takvimi
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Yıllık retrograde gezegen hareketleri takvimi ve analizi
        </Typography>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Controls */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} sm={6} md={4}>
            <FormControl fullWidth>
              <InputLabel>Yıl Seçin</InputLabel>
              <Select
                value={selectedYear}
                label="Yıl Seçin"
                onChange={(e) => setSelectedYear(e.target.value)}
              >
                {[...Array(10)].map((_, i) => {
                  const year = new Date().getFullYear() - 5 + i;
                  return (
                    <MenuItem key={year} value={year}>
                      {year}
                    </MenuItem>
                  );
                })}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6} md={6}>
            <FormControl fullWidth>
              <InputLabel>Gezegenler</InputLabel>
              <Select
                multiple
                value={selectedPlanets}
                label="Gezegenler"
                onChange={(e) => setSelectedPlanets(e.target.value)}
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selected.map((value) => (
                      <Chip 
                        key={value} 
                        label={value} 
                        size="small"
                        sx={{ textTransform: 'capitalize' }}
                      />
                    ))}
                  </Box>
                )}
              >
                {availablePlanets.map((planet) => (
                  <MenuItem key={planet} value={planet}>
                    <Box sx={{ textTransform: 'capitalize' }}>{planet}</Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={2}>
            <Button
              variant="contained"
              fullWidth
              onClick={loadCalendarData}
              disabled={loading}
              startIcon={<Timeline />}
            >
              Güncelle
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Year Summary */}
      {calendarData && (
        <Box sx={{ mb: 3 }}>
          <YearSummaryCard />
        </Box>
      )}

      {/* Calendar Grid */}
      {calendarData?.data?.calendar && (
        <Grid container spacing={2}>
          {Object.entries(calendarData.data.calendar).map(([month, monthData]) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={month}>
              <MonthCard monthData={monthData} />
            </Grid>
          ))}
        </Grid>
      )}

      {/* Planet Legend */}
      <Paper sx={{ p: 3, mt: 3 }}>
        <Typography variant="h6" gutterBottom>
          Gezegen Renk Kodu
        </Typography>
        <Box display="flex" flexWrap="wrap" gap={1}>
          {selectedPlanets.map((planet) => (
            <Chip
              key={planet}
              label={planet}
              sx={{
                bgcolor: getPlanetColor(planet),
                color: 'white',
                textTransform: 'capitalize'
              }}
            />
          ))}
        </Box>
      </Paper>

      {/* Info Panel */}
      <Paper sx={{ p: 3, mt: 3 }}>
        <Alert severity="info">
          <Typography variant="subtitle2" gutterBottom>
            📅 Takvim Kullanım Kılavuzu
          </Typography>
          <Typography variant="body2">
            • Her ay kartında o ay gerçekleşen retrograde olaylarının sayısı gösterilir
            <br />
            • Renkli etiketler hangi gezegenlerin retrograde olduğunu gösterir
            <br />
            • Yoğun renkteki aylar daha fazla retrograde aktivitesi içerir
            <br />
            • Üst kontrollerden yıl ve izlenecek gezegenler seçilebilir
          </Typography>
        </Alert>
      </Paper>
    </Box>
  );
};

export default CalendarPage;
