import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';

const getWeatherIcon = (description) => {
  const desc = description.toLowerCase();
  if (desc.includes('sun') || desc.includes('clear')) return '☀️';
  if (desc.includes('cloud')) return '☁️';
  if (desc.includes('rain') || desc.includes('drizzle')) return '🌧️';
  if (desc.includes('thunder') || desc.includes('storm')) return '⛈️';
  if (desc.includes('snow')) return '❄️';
  if (desc.includes('mist') || desc.includes('fog') || desc.includes('haze')) return '🌫️';
  return '🌡️';
};

const getForecastDateInfo = (index) => {
  const today = new Date();
  const forecastDate = new Date(today);
  forecastDate.setDate(today.getDate() + index);

  const date = forecastDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  
  if (index === 0) return { day: 'Today', date };
  if (index === 1) return { day: 'Tomorrow', date };

  const day = forecastDate.toLocaleDateString('en-US', { weekday: 'long' });
  return { day, date };
};

export default function ForecastDay({ dayData, index }) {
  if (!dayData) return null;

  const { day, date } = getForecastDateInfo(index);

  return (
    <Card sx={{
      width: '100%',
      borderRadius: '12px',
      background: 'transparent', // Make the card itself transparent
      boxShadow: 'none',
      padding: '8px 16px',
    }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        {/* Day and Date Section */}
        <Box sx={{ minWidth: '110px', textAlign: 'left' }}>
          <Typography variant="body1" fontWeight="500">
            {day}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {date}
          </Typography>
        </Box>

        {/* Icon Section - Takes up remaining space */}
        <Box sx={{ flexGrow: 1, textAlign: 'center' }}>
            <Typography variant="h5">
                {getWeatherIcon(dayData.description)}
            </Typography>
        </Box>

        {/* Temperature Section */}
        <Box sx={{ minWidth: '60px', textAlign: 'right' }}>
          <Typography variant="body1" component="span" fontWeight="500">
            {dayData.temp_max}°
          </Typography>
          <Typography variant="body2" component="span" color="text.secondary" sx={{ ml: 1 }}>
            {dayData.temp_min}°
          </Typography>
        </Box>
      </Stack>
    </Card>
  );
}
