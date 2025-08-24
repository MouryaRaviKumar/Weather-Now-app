import { useEffect, useRef } from 'react';
import './DynamicBackground.css';

const getWeatherClass = (weatherMain) => {
  if (!weatherMain) return 'weather-default';
  const main = weatherMain.toLowerCase();
  
  if (main.includes('clear')) return 'weather-clear';
  if (main.includes('cloud')) return 'weather-clouds';
  if (main.includes('rain') || main.includes('drizzle') || main.includes('thunderstorm')) return 'weather-rain';
  if (main.includes('snow')) return 'weather-snow';
  if (main.includes('mist') || main.includes('haze') || main.includes('fog')) return 'weather-mist';
  
  return 'weather-default';
};

export default function DynamicBackground({ weather }) {
  const lastWeatherClass = useRef(null);

  useEffect(() => {
    const weatherMain = weather ? weather.weather[0].main : null;
    const newWeatherClass = getWeatherClass(weatherMain);
    const body = document.body;

    if (lastWeatherClass.current) {
      body.classList.remove(lastWeatherClass.current);
    }
    body.classList.add(newWeatherClass);
    lastWeatherClass.current = newWeatherClass;
  }, [weather]);

  return null;
}
