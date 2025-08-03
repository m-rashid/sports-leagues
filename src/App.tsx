import React, { useState, useMemo } from 'react';
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  Alert,
  Button
} from '@mui/material';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { apiService } from './services/api';
import { useDebounce } from './hooks/useDebounce';
import SearchBar from './components/SearchBar';
import SportFilter from './components/SportsFilter';
import LeagueGrid from './components/LeagueGrid';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#f5f5f5',
    },
  },
  typography: {
    h3: {
      fontWeight: 700,
      letterSpacing: '-0.5px',
    },
    h6: {
      fontWeight: 300,
    },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
  },
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
  },
});

function SportsApp() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSport, setSelectedSport] = useState('');

  // Debounce search term to avoid excessive filtering
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const {
    data: leaguesResponse,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['leagues'],
    queryFn: apiService.getAllLeagues,
    staleTime: 30 * 60 * 1000, // 30 minutes
    gcTime: 60 * 60 * 1000, // 1 hour
  });

  const leagues = useMemo(() => leaguesResponse?.leagues || [], [leaguesResponse]);

  const availableSports = useMemo(() => {
    const sports = leagues.map(league => league.strSport);
    return Array.from(new Set(sports)).sort();
  }, [leagues]);

  const filteredLeagues = useMemo(() => {
    return leagues.filter(league => {
      const matchesSearch = debouncedSearchTerm === '' || 
        league.strLeague.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        (league.strLeagueAlternate && league.strLeagueAlternate.toLowerCase().includes(debouncedSearchTerm.toLowerCase()));
      
      const matchesSport = selectedSport === '' || league.strSport === selectedSport;
      
      return matchesSearch && matchesSport;
    });
  }, [leagues, debouncedSearchTerm, selectedSport]);

  const handleRetry = () => {
    refetch();
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box>
        <Box
          sx={{
            background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
            color: 'white',
            py: 4,
            textAlign: 'center',
            boxShadow: 2,
          }}
        >
          <Container maxWidth="lg">
            <Typography variant="h3" component="h1" gutterBottom>
              Sports Leagues Explorer
            </Typography>
            <Typography variant="h6" component="p">
              Discover sports leagues from around the world
            </Typography>
          </Container>
        </Box>

        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={8}>
                <SearchBar
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  placeholder="Search leagues by name..."
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <SportFilter
                  selectedSport={selectedSport}
                  onSportChange={setSelectedSport}
                  sports={availableSports}
                />
              </Grid>
            </Grid>
          </Paper>

          {/* Results Info */}
          {!isLoading && !error && (
            <Box sx={{ textAlign: 'center', mb: 2 }}>
              <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                Showing {filteredLeagues.length} of {leagues.length} leagues
                {debouncedSearchTerm && ` matching "${debouncedSearchTerm}"`}
                {selectedSport && ` in ${selectedSport}`}
              </Typography>
            </Box>
          )}

          {error && (
            <Paper elevation={2} sx={{ p: 4, textAlign: 'center' }}>
              <Alert severity="error" sx={{ mb: 2 }}>
                {error instanceof Error ? error.message : 'Failed to fetch leagues. Please check your internet connection and try again.'}
              </Alert>
              <Button variant="contained" onClick={handleRetry}>
                Try Again
              </Button>
            </Paper>
          )}

          {!error && (
            <LeagueGrid
              leagues={filteredLeagues}
              isLoading={isLoading}
              error={null}
            />
          )}
        </Container>
      </Box>
    </ThemeProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SportsApp />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;
