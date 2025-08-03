import React, { useState, useEffect, useMemo } from 'react';
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  Container,
  Typography,
  Box,
  Paper,
  Alert,
  Button,
  Stack
} from '@mui/material';
import { League } from './types/League';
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

function App() {
  const [leagues, setLeagues] = useState<League[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSport, setSelectedSport] = useState('');

  // Debounce search term to avoid excessive filtering
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Fetch leagues on component mount
  useEffect(() => {
    const fetchLeagues = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await apiService.getAllLeagues();
        setLeagues(response.leagues || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch leagues');
        console.error('Error fetching leagues:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLeagues();
  }, []);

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
    window.location.reload();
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
            <Stack 
              direction={{ xs: 'column', md: 'row' }} 
              spacing={2}
              alignItems="stretch"
            >
              <Box sx={{ flex: 2 }}>
                <SearchBar
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  placeholder="Search leagues by name..."
                />
              </Box>
              <Box sx={{ flex: 1 }}>
                <SportFilter
                  selectedSport={selectedSport}
                  onSportChange={setSelectedSport}
                  sports={availableSports}
                />
              </Box>
            </Stack>
          </Paper>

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
                {error}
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

export default App;
