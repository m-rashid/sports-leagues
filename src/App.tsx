import React, { useState, useEffect, useMemo } from 'react';
import { League } from './types/League';
import { apiService } from './services/api';
import { useDebounce } from './hooks/useDebounce';
import SearchBar from './components/SearchBar';
import SportFilter from './components/SportsFilter';
import LeagueGrid from './components/LeagueGrid';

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
    <div className="app">
      <header className="app-header">
        <h1>Sports Leagues Explorer</h1>
        <p>Discover sports leagues from around the world</p>
      </header>

      <main className="app-main">
        <div className="filters-container">
          <div className="filter-row">
            <div className="filter-item">
              <SearchBar
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                placeholder="Search leagues by name..."
              />
            </div>
            <div className="filter-item">
              <SportFilter
                selectedSport={selectedSport}
                onSportChange={setSelectedSport}
                sports={availableSports}
              />
            </div>
          </div>
        </div>

        <div className="results-info">
          {!isLoading && !error && (
            <p>
              Showing {filteredLeagues.length} of {leagues.length} leagues
              {debouncedSearchTerm && ` matching "${debouncedSearchTerm}"`}
              {selectedSport && ` in ${selectedSport}`}
            </p>
          )}
        </div>

        {error && (
          <div className="error-container">
            <p>Error: {error}</p>
            <button onClick={handleRetry} className="retry-button">
              Try Again
            </button>
          </div>
        )}

        {!error && (
          <LeagueGrid
            leagues={filteredLeagues}
            isLoading={isLoading}
            error={null}
          />
        )}
      </main>
    </div>
  );
}

export default App;
