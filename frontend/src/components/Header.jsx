import { useState } from 'react';
import { Link } from 'react-router-dom';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import { styled } from '@mui/material/styles';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const MaterialUISwitch = styled(Switch)(({ theme }) => ({
  // ... (The full styled switch code remains the same)
  width: 62,
  height: 34,
  padding: 7,
  '& .MuiSwitch-switchBase': {
    margin: 1,
    padding: 0,
    transform: 'translateX(6px)',
    '&.Mui-checked': {
      color: '#fff',
      transform: 'translateX(22px)',
      '& .MuiSwitch-thumb:before': {
        backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" height="20" width="20" viewBox="0 0 20 20"><path fill="${encodeURIComponent(
          '#fff',
        )}" d="M4.2 2.5l-.7 1.8-1.8.7 1.8.7.7 1.8.6-1.8L6.7 5l-1.9-.7-.6-1.8zm15 8.3a6.7 6.7 0 11-6.6-6.6 5.8 5.8 0 006.6 6.6z"/></svg>')`,
      },
      '& + .MuiSwitch-track': {
        opacity: 1,
        backgroundColor: theme.palette.mode === 'dark' ? '#8796A5' : '#aab4be',
      },
    },
  },
  '& .MuiSwitch-thumb': {
    backgroundColor: theme.palette.mode === 'dark' ? '#003892' : '#001e3c',
    width: 32,
    height: 32,
    '&::before': {
      content: "''",
      position: 'absolute',
      width: '100%',
      height: '100%',
      left: 0,
      top: 0,
      backgroundRepeat: 'no-repeat',
      backgroundPosition: 'center',
      backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" height="20" width="20" viewBox="0 0 20 20"><path fill="${encodeURIComponent(
        '#fff',
      )}" d="M9.305 1.667V3.75h1.389V1.667h-1.39zm-4.707 1.95l-.982.982L5.09 6.072l.982-.982-1.473-1.473zm10.802 0L13.927 5.09l.982.982 1.473-1.473-.982-.982zM10 5.139a4.872 4.872 0 00-4.862 4.86A4.872 4.872 0 0010 14.862 4.872 4.872 0 0014.86 10 4.872 4.872 0 0010 5.139zm0 1.389A3.462 3.462 0 0113.471 10a3.462 3.462 0 01-3.473 3.472A3.462 3.462 0 016.527 10 3.462 3.462 0 0110 6.528zM1.665 9.305v1.39h2.083v-1.39H1.666zm14.583 0v1.39h2.084v-1.39h-2.084zM5.09 13.928L3.616 15.4l.982.982 1.473-1.473-.982-.982zm9.82 0l-.982.982 1.473 1.473.982-.982-1.473-1.473zM9.305 16.25v2.083h1.389V16.25h-1.39z"/></svg>')`,
    },
  },
  '& .MuiSwitch-track': {
    opacity: 1,
    backgroundColor: theme.palette.mode === 'dark' ? '#8796A5' : '#aab4be',
    borderRadius: 20 / 2,
  },
}));

export default function Header({ city, setCity, handleSubmit }) {
  const { isAuthenticated, logout } = useAuth();
  const { mode, toggleTheme } = useTheme();
  // 1. Add state to manage the validation error
  const [cityError, setCityError] = useState('');

  const handleLocalSubmit = (e) => {
    e.preventDefault();
    if (!city.trim()) {
      // 2. If the city is empty, set the error message
      setCityError('Please enter a city name');
    } else {
      // 3. If the city is valid, clear the error and call the parent's submit function
      setCityError('');
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleLocalSubmit}>
      <Stack 
          spacing={1} 
          direction={{ xs: 'column', sm: 'row' }}
          alignItems="center"
      >
          <Typography variant="h6" sx={{ flexShrink: 0, mr: { sm: 2 }, mb: { xs: 1, sm: 0 } }}>
              Weather Now
          </Typography>
          <TextField 
              fullWidth 
              placeholder="Enter City Name" 
              variant="outlined" 
              // The 'required' prop is removed to disable the browser's default pop-up
              value={city} 
              onChange={(e) => {
                setCity(e.target.value);
                if (e.target.value) setCityError(''); // Clear error as user types
              }}
              size="small"
              // 4. Display the error state and helper text
              error={!!cityError}
              helperText={cityError}
          />
          <Stack direction="row" spacing={1} sx={{ width: { xs: '100%', sm: 'auto'} }} alignItems="center">
              <Button variant="contained" type="submit" sx={{ boxShadow: 'none', flexGrow: 1 }}>Search</Button>
              
              {isAuthenticated ? (
                  <Button onClick={logout} variant="text">Logout</Button>
              ) : (
                  <Button component={Link} to="/login" variant="outlined">Login</Button>
              )}
              <MaterialUISwitch checked={mode === 'dark'} onChange={toggleTheme} />
          </Stack>
      </Stack>
    </form>
  );
}
