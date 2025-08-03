import React from 'react';
import { League } from '../types/League';
import LeagueCard from './LeagueCard';

interface LeagueGridProps {
  leagues: League[];
  isLoading: boolean;
  error: string | null;
}

const LeagueGrid: React.FC<LeagueGridProps> = ({ leagues, isLoading, error }) => {
  if (isLoading) {
    return (
      <div className="league-grid-loading">
        <div className="loading-spinner"></div>
        <p>Loading leagues...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="league-grid-error">
        <p>Error: {error}</p>
      </div>
    );
  }

  if (leagues.length === 0) {
    return (
      <div className="league-grid-empty">
        <p>No leagues found matching your criteria.</p>
      </div>
    );
  }

  return (
    <div className="league-grid">
      {leagues.map((league) => (
        <LeagueCard key={league.idLeague} league={league} />
      ))}
    </div>
  );
};

export default LeagueGrid;
