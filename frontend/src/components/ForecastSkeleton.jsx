    import Card from '@mui/material/Card';
    import CardContent from '@mui/material/CardContent';
    import Skeleton from '@mui/material/Skeleton';
    import Stack from '@mui/material/Stack';

    export default function ForecastSkeleton() {
      return (
        <Card sx={{ 
            flex: 1,
            height: '100%',
            borderRadius: '16px',
            boxShadow: 'none',
            border: (theme) => `1px solid ${theme.palette.divider}`
        }}>
          <CardContent>
            <Skeleton variant="text" width="50%" height={32} sx={{ mb: 2 }} />
            <Stack direction="column" spacing={1.5}>
              {[...Array(5)].map((_, index) => (
                <Skeleton key={index} variant="rounded" width="100%" height={60} />
              ))}
            </Stack>
          </CardContent>
        </Card>
      );
    }
    