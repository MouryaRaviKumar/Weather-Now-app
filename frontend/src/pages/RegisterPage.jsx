import { useState, useEffect } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';

const PasswordRequirement = ({ met, text }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
        {met ? <CheckCircleIcon color="success" sx={{ mr: 1, fontSize: '1.25rem' }} /> : <CancelIcon color="error" sx={{ mr: 1, fontSize: '1.25rem' }} />}
        <Typography 
            variant="body2" 
            color={met ? 'text.primary' : 'text.secondary'}
        >
            {text}
        </Typography>
    </Box>
);

export default function RegisterPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState(null);
    // Add state for field-specific errors
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [passwordValidations, setPasswordValidations] = useState({
        length: false,
        uppercase: false,
        lowercase: false,
        number: false,
        specialChar: false,
    });
    const navigate = useNavigate();

    useEffect(() => {
        setPasswordValidations({
            length: password.length >= 8,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            number: /\d/.test(password),
            specialChar: /[@$!%*?&]/.test(password),
        });
    }, [password]);

    const allRequirementsMet = Object.values(passwordValidations).every(Boolean);
    const passwordsMatch = password && password === confirmPassword;
    const isFormValid = allRequirementsMet && passwordsMatch;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setEmailError('');
        setPasswordError('');

        // Custom validation logic for empty fields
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
        
        if (!isFormValid) {
            setError('Please ensure all password requirements are met and passwords match.');
            return;
        }

        try {
            const response = await fetch('http://localhost:8080/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Failed to register');
            }
            navigate('/login');
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <Card sx={{ maxWidth: 450, width: '100%', p: 4, borderRadius: '20px' }}>
            <Typography variant="h4" component="h1" gutterBottom align="center">
                Register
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
                            if(e.target.value) setEmailError('');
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
                            if(e.target.value) setPasswordError('');
                        }}
                        error={!!passwordError}
                        helperText={passwordError}
                    />
                    
                    <Box sx={{ textAlign: 'left', my: 1, p: 2, border: (theme) => `1px solid ${theme.palette.divider}`, borderRadius: 1 }}>
                        <PasswordRequirement met={passwordValidations.length} text="At least 8 characters" />
                        <PasswordRequirement met={passwordValidations.uppercase} text="At least one uppercase letter" />
                        <PasswordRequirement met={passwordValidations.lowercase} text="At least one lowercase letter" />
                        <PasswordRequirement met={passwordValidations.number} text="At least one number" />
                        <PasswordRequirement met={passwordValidations.specialChar} text="At least one special character (@$!%*?&)" />
                    </Box>

                    <TextField 
                        label="Confirm Password" 
                        type="password" 
                        variant="outlined" 
                        value={confirmPassword} 
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        error={confirmPassword && !passwordsMatch}
                        helperText={confirmPassword && !passwordsMatch ? "Passwords do not match" : ""}
                    />

                    <Button variant="contained" type="submit" disabled={!isFormValid} size="large">
                        Register
                    </Button>
                </Stack>
            </form>
            <Typography variant="body1" sx={{ mt: 3 }} align="center">
                Already have an account?{' '}
                <Link component={RouterLink} to="/login" underline="hover">
                    Login here
                </Link>
            </Typography>
        </Card>
    );
}
