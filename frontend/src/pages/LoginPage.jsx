import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  // Add state for field-specific errors
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setEmailError('');
    setPasswordError('');

    // Custom validation logic
    let isValid = true;
    if (!email.trim()) {
      setEmailError('Email is required');
      isValid = false;
    }
    if (!password.trim()) {
      setPasswordError('Password is required');
      isValid = false;
    }
    if (!isValid) return;

    try {
      const response = await fetch('http://localhost:8080/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to login');
      }

      login(data.token);
      navigate('/');

    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Card sx={{ maxWidth: 450, width: '100%', p: 4, borderRadius: '20px' }}>
        <Typography variant="h4" component="h1" gutterBottom align="center">
            Login
        </Typography>
        <form onSubmit={handleSubmit}>
            <Stack spacing={2}>
                {error && <Alert severity="error">{error}</Alert>}
                <TextField
                    label="Email"
                    type="email"
                    variant="outlined"
                    value={email}
                    onChange={(e) => {
                        setEmail(e.target.value);
                        if (e.target.value) setEmailError('');
                    }}
                    error={!!emailError}
                    helperText={emailError}
                />
                <TextField
                    label="Password"
                    type="password"
                    variant="outlined"
                    value={password}
                    onChange={(e) => {
                        setPassword(e.target.value);
                        if (e.target.value) setPasswordError('');
                    }}
                    error={!!passwordError}
                    helperText={passwordError}
                />
                <Button variant="contained" type="submit" size="large">
                    Login
                </Button>
            </Stack>
        </form>
        <Typography variant="body1" sx={{ mt: 3 }} align="center">
            Don't have an account?{' '}
            <Link component={RouterLink} to="/register" underline="hover">
                Register here
            </Link>
        </Typography>
    </Card>
  );
}
