import React from 'react';
import {
  Grid,
  Box,
  CircularProgress,
  Typography,
  Paper,
  Fade
} from '@mui/material';
import { League } from '../types/League';
import LeagueCard from './LeagueCard';

interface LeagueGridProps {
  leagues: League[];
  isLoading: boolean;
  error: string | null;
}

const LeagueGrid: React.FC<LeagueGridProps> = ({ leagues, isLoading, error }) => {
  if (error) {
    return (
      <Paper
        elevation={2}
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          p: 6,
          textAlign: 'center',
        }}
      >
        <Typography variant="h6" color="error">
          Error: {error}
        </Typography>
      </Paper>
    );
  }

  if (isLoading) {
    return (
      <Fade in={isLoading}>
        <Paper
          elevation={2}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            p: 6,
            textAlign: 'center',
          }}
        >
          <CircularProgress size={48} sx={{ mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            Loading leagues...
          </Typography>
        </Paper>
      </Fade>
    );
  }

  if (leagues.length === 0) {
    return (
      <Paper
        elevation={2}
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          p: 6,
          textAlign: 'center',
        }}
      >
        <Box>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No leagues found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Try adjusting your search criteria or filters
          </Typography>
        </Box>
      </Paper>
    );
  }

  return (
    <Grid container spacing={3}>
      {leagues.map((league, index) => (
        <Grid key={league.idLeague} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
          <Fade in timeout={300 + index * 50}>
            <Box>
              <LeagueCard league={league} />
            </Box>
          </Fade>
        </Grid>
      ))}
    </Grid>
  );
};

export default LeagueGrid;
