import { useState, useEffect } from "react";
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Card from '@mui/material/Card';
import Header from './components/Header';
import WeatherDetails from "./WeatherDetails";
import Forecast from './components/Forecast';
import FavoritesList from './components/FavoritesList';
import SearchHistory from './components/SearchHistory';
import DynamicBackground from './components/DynamicBackground';
import WeatherDetailsSkeleton from './components/WeatherDetailsSkeleton';
import ForecastSkeleton from './components/ForecastSkeleton';
import FavoritesListSkeleton from './components/FavoritesListSkeleton';
import { useAuth } from './context/AuthContext';

export default function SearchBox() {
    const [city, setCity] = useState("");
    const [weather, setWeather] = useState(null);
    const [forecast, setForecast] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const { token, logout, isAuthenticated } = useAuth();
    const [favoritesKey, setFavoritesKey] = useState(0);
    const [historyKey, setHistoryKey] = useState(0);
    const [feedback, setFeedback] = useState({ message: '', type: 'success' });
    const fetchWeatherByCoords = async (latitude, longitude) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('http://localhost:8080/api/weather/coordinates', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ latitude, longitude }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Failed to fetch weather');
            fetchAllWeatherData(data.name); 
        } catch (err) {
            setError(err.message);
            setLoading(false);
        }
    };

    useEffect(() => {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            fetchWeatherByCoords(latitude, longitude);
          },
          (error) => {
            console.error("Error getting geolocation:", error.message);
            setError("Could not get location. Please search for a city manually.");
            setLoading(false);
          }
        );
    }, []);

    const updateSearchHistory = async (newCity) => {
        if (!isAuthenticated) return;
        try {
            await fetch('http://localhost:8080/api/history', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ city: newCity }),
            });
            setHistoryKey(prevKey => prevKey + 1);
        } catch (err) {
            console.error("Failed to update search history:", err);
        }
    };

    const fetchAllWeatherData = async (city) => {
        setLoading(true);
        setError(null);
        setWeather(null);
        setForecast(null);
        try {
            const weatherResponse = await fetch(`http://localhost:8080/api/weather/${city}`);
            const weatherData = await weatherResponse.json();
            if (!weatherResponse.ok) throw new Error(weatherData.message || 'Failed to fetch weather');
            setWeather(weatherData);
            updateSearchHistory(city);

            if (isAuthenticated) {
                const forecastResponse = await fetch(`http://localhost:8080/api/forecast/${city}`, {
                    headers: { 'Authorization': `Bearer ${token}` },
                });
                const forecastData = await forecastResponse.json();
                if (!forecastResponse.ok) throw new Error(forecastData.message || 'Failed to fetch forecast');
                setForecast(forecastData.forecast);
            }
        } catch (err) {
            if (String(err).includes('401')) logout();
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleAddToFavorites = async () => {
        if (!weather) return;
        try {
            const response = await fetch('http://localhost:8080/api/favorites', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ city: weather.name }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Failed to add favorite');
            setFavoritesKey(prevKey => prevKey + 1);
            // 2. Set success feedback
            setFeedback({ message: 'Added to favorites!', type: 'success' });
        } catch (err) {
            // 2. Set error feedback
            setFeedback({ message: err.message, type: 'error' });
        } finally {
            // 3. Clear the feedback message after 3 seconds
            setTimeout(() => setFeedback({ message: '', type: 'success' }), 3000);
        }
    };

    const handleSubmit = (evt) => {
        evt.preventDefault();
        if (!city.trim()) return;
        fetchAllWeatherData(city);
        setCity("");
    };

    return (
        <>
            <DynamicBackground weather={weather} />

            <Typography 
                variant="h2" 
                component="h1" 
                sx={{ 
                    color: 'white', 
                    fontWeight: '600', 
                    mb: 3,
                    fontSize: { xs: '2.5rem', md: '3.75rem' } 
                }}
            >
                Weather Now
            </Typography>

            <Card 
                className="mobile-card-padding"
                sx={{
                    width: '100%',
                    maxWidth: '1200px',
                    padding: '2rem',
                    borderRadius: '20px',
                    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
                }}
            >
                <Header city={city} setCity={setCity} handleSubmit={handleSubmit} />

                {isAuthenticated && <SearchHistory historyKey={historyKey} onSelectCity={fetchAllWeatherData} />}

                <div className="weather-display-area">
                    {loading ? (
                        <>
                            <WeatherDetailsSkeleton />
                            {isAuthenticated && <ForecastSkeleton />}
                            {isAuthenticated && <FavoritesListSkeleton />}
                        </>
                    ) : error && !weather ? (
                        <Alert severity="info" sx={{ width: '100%' }}>{error}</Alert>
                    ) : (
                        <>
                            {weather && (
                                <WeatherDetails 
                                    weather={weather} 
                                    onAddToFavorites={handleAddToFavorites} 
                                    isAuthenticated={isAuthenticated}
                                    feedback={feedback} // 4. Pass feedback down as a prop
                                />
                            )}
                            {isAuthenticated && forecast && <Forecast forecastData={forecast} />}
                            {isAuthenticated && <FavoritesList key={favoritesKey} onSelectCity={fetchAllWeatherData} />}
                        </>
                    )}
                </div>
            </Card>
        </>
    );
}
