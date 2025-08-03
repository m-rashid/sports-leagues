import { useState, useCallback } from 'react';
import { apiService } from '../services/api';

interface UseLeagueBadgeReturn {
  badgeUrl: string | null;
  isLoading: boolean;
  error: string | null;
  loadBadge: () => Promise<void>;
}

export const useLeagueBadge = (leagueId: string): UseLeagueBadgeReturn => {
  const [badgeUrl, setBadgeUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBadge = useCallback(async () => {
    if (badgeUrl || isLoading) return; // Don't fetch if already loaded or loading

    setIsLoading(true);
    setError(null);

    try {
      const response = await apiService.getLeagueDetails(leagueId);
      if (response.leagues && response.leagues.length > 0) {
        const leagueDetails = response.leagues[0];
        // Try badge first, then logo, then trophy as fallback
        const imageUrl = leagueDetails.strBadge || leagueDetails.strLogo || leagueDetails.strTrophy;
        setBadgeUrl(imageUrl || null);
        
        if (!imageUrl) {
          setError('No badge available');
        }
      } else {
        setError('League details not found');
      }
    } catch (err) {
      setError('Failed to load badge');
      console.error('Error fetching league details:', err);
    } finally {
      setIsLoading(false);
    }
  }, [leagueId, badgeUrl, isLoading]);

  return {
    badgeUrl,
    isLoading,
    error,
    loadBadge
  };
};
