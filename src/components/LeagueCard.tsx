import React, { useState } from 'react';
import { League } from '../types/League';
import { apiService } from '../services/api';
import './LeagueCard.css';

interface LeagueCardProps {
  league: League;
}

const LeagueCard: React.FC<LeagueCardProps> = ({ league }) => {
  const [badgeUrl, setBadgeUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCardClick = async () => {
    if (badgeUrl || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await apiService.getLeagueDetails(league.idLeague);
      if (response.leagues && response.leagues.length > 0) {
        const leagueDetails = response.leagues[0];
        const imageUrl = leagueDetails.strBadge || leagueDetails.strLogo || leagueDetails.strTrophy;
        setBadgeUrl(imageUrl || null);
      }
    } catch (err) {
      setError('Failed to load badge');
      console.error('Error fetching league details:', err);
    } finally {
      setIsLoading(false);
    }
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
          <div className="badge-loading">Loading badge...</div>
        )}
        
        {error && (
          <div className="badge-error">{error}</div>
        )}
        
        {badgeUrl && (
          <div className="badge-container">
            <img 
              src={badgeUrl} 
              alt={`${league.strLeague} badge`}
              className="league-badge"
              onError={() => setBadgeUrl(null)}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default LeagueCard;
