import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import { T } from '@/lib/theme';

const PLACEHOLDER_COUNT = 6;

export default function CatalogLoading() {
  return (
    <>
      <Skeleton variant="text" width={160} height={44} />
      <Skeleton variant="rounded" height={40} sx={{ mt: 2, mb: 3, maxWidth: 480 }} />
      <Grid container spacing={2} aria-busy="true" aria-label="Loading APIs">
        {Array.from({ length: PLACEHOLDER_COUNT }, (_, index) => (
          <Grid key={index} size={{ xs: 12, sm: 6, md: 4 }}>
            <Skeleton variant="rounded" height={196} sx={{ borderRadius: T.radiusMd }} />
          </Grid>
        ))}
      </Grid>
    </>
  );
}
