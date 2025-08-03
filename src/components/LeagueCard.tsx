import React from 'react';
import { League } from '../types/League';
import { useLeagueBadge } from '../hooks/useLeagueBadge';
import './LeagueCard.css';

interface LeagueCardProps {
  league: League;
}

const LeagueCard: React.FC<LeagueCardProps> = ({ league }) => {
  const { badgeUrl, isLoading, error, loadBadge } = useLeagueBadge(league.idLeague);

  const handleCardClick = () => {
    loadBadge();
  };

  const handleImageError = () => {
    // Image failed to load, we could set a fallback here if needed
    console.warn(`Failed to load badge for ${league.strLeague}`);
  };

  return (
    <div className="league-card" onClick={handleCardClick}>
      <div className="league-card-content">
        <h3 className="league-name">{league.strLeague}</h3>
        <p className="league-sport">{league.strSport}</p>
        {league.strLeagueAlternate && (
          <p className="league-alternate">{league.strLeagueAlternate}</p>
        )}
        
        {isLoading && (
          <div className="badge-loading">
            <div className="loading-spinner-small"></div>
            <span>Loading badge...</span>
          </div>
        )}
        
        {error && !isLoading && (
          <div className="badge-error">{error}</div>
        )}
        
        {badgeUrl && !isLoading && (
          <div className="badge-container">
            <img 
              src={badgeUrl} 
              alt={`${league.strLeague} badge`}
              className="league-badge"
              onError={handleImageError}
            />
          </div>
        )}

        {!badgeUrl && !isLoading && !error && (
          <div className="badge-placeholder">
            <span>Click to load badge</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeagueCard;
