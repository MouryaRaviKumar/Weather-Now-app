import { createTheme } from '@mui/material/styles';

export const lightTheme = createTheme({
  palette: {
    mode: 'light',
    background: {
      default: '#F4F7FA',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#1A2027',
      secondary: '#6C757D',
    },
    divider: '#e0e0e0',
  },
});

export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: '#1A2027',
      paper: '#252E3D', // A slightly different shade for cards
    },
    text: {
      primary: '#F7FAFC',
      secondary: '#A0AEC0',
    },
    divider: '#4A5568', // A darker grey border for dark mode
  },
});
