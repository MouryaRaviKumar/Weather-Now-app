    import Card from '@mui/material/Card';
    import CardContent from '@mui/material/CardContent';
    import Skeleton from '@mui/material/Skeleton';
    import Grid from '@mui/material/Grid';
    import Box from '@mui/material/Box';

    export default function WeatherDetailsSkeleton() {
        return (
            <Card sx={{ 
                flex: 1,
                borderRadius: '16px',
                boxShadow: 'none',
                border: (theme) => `1px solid ${theme.palette.divider}`
            }}>
                <CardContent>
                    <Skeleton variant="text" width="60%" height={40} />
                    <Skeleton variant="text" width="40%" height={20} sx={{ mb: 2 }} />
                    <Box sx={{ display: 'flex', alignItems: 'center', my: 2 }}>
                        <Skeleton variant="text" width={100} height={70} />
                        <Skeleton variant="circular" width={40} height={40} sx={{ ml: 2 }} />
                    </Box>
                    <Skeleton variant="text" width="50%" height={24} sx={{ mb: 2 }} />
                    <Grid container spacing={1}>
                        <Grid item xs={6}>
                            <Skeleton variant="text" width="80%" />
                        </Grid>
                        <Grid item xs={6}>
                            <Skeleton variant="text" width="80%" />
                        </Grid>
                        <Grid item xs={6}>
                            <Skeleton variant="text" width="80%" />
                        </Grid>
                        <Grid item xs={6}>
                            <Skeleton variant="text" width="80%" />
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
        );
    }
    