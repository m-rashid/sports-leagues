import React, { useState, useMemo } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  Alert,
  Button
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import { QUERY_KEYS, CACHE_TIMES } from '../constants/queryKeys';
import SearchBar from '../components/SearchBar';
import SportFilter from '../components/SportsFilter';
import LeagueGrid from '../components/LeagueGrid';

const HomePage: React.FC = () => {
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
    queryKey: QUERY_KEYS.LEAGUES,
    queryFn: apiService.getAllLeagues,
    staleTime: CACHE_TIMES.MEDIUM, // 30 minutes
    gcTime: CACHE_TIMES.LONG, // 1 hour
  });

  const leagues = useMemo(() => leaguesResponse?.leagues || [], [leaguesResponse]);

  // Get unique sports for the filter dropdown
  const availableSports = useMemo(() => {
    const sports = leagues.map(league => league.strSport);
    return Array.from(new Set(sports)).sort();
  }, [leagues]);

  // Filter leagues based on search term and selected sport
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
    <Box>
      {/* Header */}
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

=      <Container maxWidth="lg" sx={{ py: 4 }} component="main" role="main">
        <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 8 }}>
              <SearchBar
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                placeholder="Search leagues by name..."
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <SportFilter
                selectedSport={selectedSport}
                onSportChange={setSelectedSport}
                sports={availableSports}
              />
            </Grid>
          </Grid>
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
              Failed to fetch leagues. Please check your internet connection and try again.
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
  );
};

export default HomePage;
