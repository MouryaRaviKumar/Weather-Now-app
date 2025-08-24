import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import IconButton from '@mui/material/IconButton';
import DeleteIcon from '@mui/icons-material/Delete';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';

export default function FavoritesList({ onSelectCity, key }) {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { token } = useAuth();

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://localhost:8080/api/favorites', {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to fetch favorites');
        setFavorites(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchFavorites();
  }, [token, key]);

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`http://localhost:8080/api/favorites/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to delete favorite');
      setFavorites(favorites.filter((fav) => fav._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        style={{ flex: 1 }}
    >
        <Card sx={{
          height: '100%',
          borderRadius: '16px',
          boxShadow: 'none',
          border: (theme) => `1px solid ${theme.palette.divider}`,
          alignSelf: 'flex-start'
        }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: '500', textAlign: 'left' }}>
                My Favorite Cities
              </Typography>
              {loading && <CircularProgress size={24} />}
              {error && <Alert severity="error">{error}</Alert>}
              {!loading && !error && (
                <List dense>
                  {favorites.length > 0 ? (
                    favorites.map((fav) => (
                      <ListItem
                        key={fav._id}
                        secondaryAction={
                          <IconButton edge="end" aria-label="delete" onClick={() => handleDelete(fav._id)}>
                            <DeleteIcon />
                          </IconButton>
                        }
                        button
                        onClick={() => onSelectCity(fav.city)}
                        sx={{ textTransform: 'capitalize' }}
                      >
                        <ListItemText primary={fav.city} />
                      </ListItem>
                    ))
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      You haven't added any favorites yet.
                    </Typography>
                  )}
                </List>
              )}
            </CardContent>
        </Card>
    </motion.div>
  );
}
