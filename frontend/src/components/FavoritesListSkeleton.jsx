    import Card from '@mui/material/Card';
    import CardContent from '@mui/material/CardContent';
    import Skeleton from '@mui/material/Skeleton';
    import Stack from '@mui/material/Stack';

    export default function FavoritesListSkeleton() {
      return (
        <Card sx={{
          flex: 1,
          height: '100%',
          borderRadius: '16px',
          boxShadow: 'none',
          border: (theme) => `1px solid ${theme.palette.divider}`
        }}>
            <CardContent>
              <Skeleton variant="text" width="60%" height={32} sx={{ mb: 2 }} />
              <Stack direction="column" spacing={1}>
                {[...Array(3)].map((_, index) => (
                  <Skeleton key={index} variant="text" width="80%" height={24} />
                ))}
              </Stack>
            </CardContent>
        </Card>
      );
    }
    