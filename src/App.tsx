import React, { useState, useEffect, useMemo } from 'react';
import { League } from './types/League';
import { apiService } from './services/api';
import SearchBar from './components/SearchBar';
import SportFilter from './components/SportsFilter';
import LeagueGrid from './components/LeagueGrid';
import './App.css';

function App() {
  const [leagues, setLeagues] = useState<League[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSport, setSelectedSport] = useState('');

  // Fetch leagues on component mount
  useEffect(() => {
    const fetchLeagues = async () => {
      try {
        setIsLoading(true);
        const response = await apiService.getAllLeagues();
        setLeagues(response.leagues || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch leagues');
      } finally {
        setIsLoading(false);
      }
    };

    fetchLeagues();
  }, []);

  // Get unique sports for the filter dropdown
  const availableSports = useMemo(() => {
    const sports = leagues.map(league => league.strSport);
    return Array.from(new Set(sports)).sort();
  }, [leagues]);

  // Filter leagues based on search term and selected sport
  const filteredLeagues = useMemo(() => {
    return leagues.filter(league => {
      const matchesSearch = searchTerm === '' || 
        league.strLeague.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (league.strLeagueAlternate && league.strLeagueAlternate.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesSport = selectedSport === '' || league.strSport === selectedSport;
      
      return matchesSearch && matchesSport;
    });
  }, [leagues, searchTerm, selectedSport]);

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
              {searchTerm && ` matching "${searchTerm}"`}
              {selectedSport && ` in ${selectedSport}`}
            </p>
          )}
        </div>

        <LeagueGrid
          leagues={filteredLeagues}
          isLoading={isLoading}
          error={error}
        />
      </main>
    </div>
  );
}

export default App;
