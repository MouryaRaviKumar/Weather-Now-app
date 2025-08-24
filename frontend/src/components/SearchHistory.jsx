import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';

export default function SearchHistory({ historyKey, onSelectCity }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { token } = useAuth();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch('http://localhost:8080/api/history', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to fetch history');
        setHistory(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchHistory();
    }
  }, [token, historyKey]);

  const handleDelete = async (cityToDelete) => {
    try {
      const response = await fetch('http://localhost:8080/api/history', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ city: cityToDelete }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete history item');
      }
      setHistory(data);
    } catch (err) {
      setError(err.message);
    }
  };
  
  if (!loading && !error && history.length === 0) {
    return null;
  }

  return (
    <Paper elevation={0} sx={{ 
        border: (theme) => `1px solid ${theme.palette.divider}`,
        borderRadius: '16px', 
        mt: 2, 
        p: 2 
    }}>
      <Typography variant="h6" gutterBottom sx={{ fontWeight: '500', textAlign: 'left' }}>
        Recent Searches
      </Typography>
      {loading && <CircularProgress size={24} />}
      {error && <Alert severity="error">{error}</Alert>}
      {!loading && !error && (
        <List dense>
          {history.map((city, index) => (
            <ListItem
              key={index}
              secondaryAction={
                <IconButton edge="end" aria-label="delete" onClick={() => handleDelete(city)}>
                  <CloseIcon fontSize="small" />
                </IconButton>
              }
              disablePadding
            >
              <ListItemButton onClick={() => onSelectCity(city)} sx={{ textTransform: 'capitalize' }}>
                <ListItemText primary={city} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      )}
    </Paper>
  );
}
