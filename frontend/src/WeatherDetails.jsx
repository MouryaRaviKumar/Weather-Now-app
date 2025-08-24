import { motion } from 'framer-motion';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import AddIcon from '@mui/icons-material/Add';

const getWeatherIcon = (weatherMain) => {
  const main = weatherMain.toLowerCase();
  if (main.includes('sun') || main.includes('clear')) return '☀️';
  if (main.includes('cloud')) return '☁️';
  if (main.includes('rain') || main.includes('drizzle')) return '🌧️';
  if (main.includes('thunder') || main.includes('storm')) return '⛈️';
  if (main.includes('snow')) return '❄️';
  if (main.includes('mist') || main.includes('fog') || main.includes('haze')) return '🌫️';
  return '🌡️';
};

// New helper function to format the timestamp from the API
const formatTime = (timestamp) => {
    // The API gives time in seconds, but JavaScript needs milliseconds
    const date = new Date(timestamp * 1000);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
};

export default function WeatherDetails({ weather, onAddToFavorites, isAuthenticated }) {
    if (!weather) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            style={{ flex: 1, display: 'flex' }}
        >
            <Card sx={{ 
                width: '100%',
                borderRadius: '16px',
                boxShadow: 'none',
                border: (theme) => `1px solid ${theme.palette.divider}`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
            }}>
                <CardContent>
                    <Typography variant="h4" component="h2" fontWeight="500">
                        {weather.name}, {weather.sys?.country}
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ textTransform: 'capitalize', mb: 2 }}>
                        {weather.weather[0].description}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', my: 2 }}>
                        <Typography variant="h2" component="span" fontWeight="600">
                            {Math.round(weather.main.temp)}°C
                        </Typography>
                        <Typography variant="h3" component="span" sx={{ ml: 2 }}>
                            {getWeatherIcon(weather.weather[0].main)}
                        </Typography>
                    </Box>

                    <Typography variant="body1" sx={{ mb: 2 }}>
                        Feels like {Math.round(weather.main.feels_like)}°C.
                    </Typography>

                    <Grid container spacing={1}>
                        <Grid item xs={6}>
                            <Typography variant="body2" color="text.secondary">
                                Humidity: {weather.main.humidity}%
                            </Typography>
                        </Grid>
                        <Grid item xs={6}>
                            <Typography variant="body2" color="text.secondary">
                                Wind: {weather.wind.speed} m/s
                            </Typography>
                        </Grid>
                        <Grid item xs={6}>
                            <Typography variant="body2" color="text.secondary">
                                Max Temp: {Math.round(weather.main.temp_max)}°C
                            </Typography>
                        </Grid>
                        <Grid item xs={6}>
                            <Typography variant="body2" color="text.secondary">
                                Min Temp: {Math.round(weather.main.temp_min)}°C
                            </Typography>
                        </Grid>
                        {/* Add the new Sunrise and Sunset times */}
                        <Grid item xs={6}>
                            <Typography variant="body2" color="text.secondary">
                                🌅 Sunrise: {formatTime(weather.sys.sunrise)}
                            </Typography>
                        </Grid>
                        <Grid item xs={6}>
                            <Typography variant="body2" color="text.secondary">
                                🌇 Sunset: {formatTime(weather.sys.sunset)}
                            </Typography>
                        </Grid>
                    </Grid>
                </CardContent>

                {isAuthenticated && (
                    <CardActions sx={{ padding: '16px', pt: 0 }}>
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={onAddToFavorites}
                            fullWidth
                        >
                            Add to Favorites
                        </Button>
                    </CardActions>
                )}
            </Card>
        </motion.div>
    );
}
