import { useState, useCallback } from 'react';
import { apiService } from '../services/api';

interface UseLeagueBadgeReturn {
  badgeUrl: string | null;
  isLoading: boolean;
  error: string | null;
  loadBadge: () => Promise<void>;
  hasFallback: boolean;
}

const FALLBACK_IMAGE = '/generic-league.svg';

export const useLeagueBadge = (leagueId: string): UseLeagueBadgeReturn => {
  const [badgeUrl, setBadgeUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasFallback, setHasFallback] = useState(false);

  const loadBadge = useCallback(async () => {
    if (badgeUrl || isLoading) return; // Don't fetch if already loaded or loading

    setIsLoading(true);
    setError(null);
    setHasFallback(false);

    try {
      const response = await apiService.getLeagueDetails(leagueId);
      if (response.leagues && response.leagues.length > 0) {
        const leagueDetails = response.leagues[0];
        // Try badge first, then logo, then trophy as fallback
        const imageUrl = leagueDetails.strBadge || leagueDetails.strLogo || leagueDetails.strTrophy;
        
        if (imageUrl) {
          // Test if the image URL is accessible
          const img = new Image();
          img.onload = () => {
            setBadgeUrl(imageUrl);
            setHasFallback(false);
          };
          img.onerror = () => {
            console.warn(`Image failed to load for league ${leagueId}, using fallback`);
            setBadgeUrl(FALLBACK_IMAGE);
            setHasFallback(true);
            setError('Image failed to load, showing generic badge');
          };
          img.src = imageUrl;
        } else {
          // No image URL available, use fallback
          setBadgeUrl(FALLBACK_IMAGE);
          setHasFallback(true);
          setError('No badge available, showing generic badge');
        }
      } else {
        // No league details found, use fallback
        setBadgeUrl(FALLBACK_IMAGE);
        setHasFallback(true);
        setError('League details not found, showing generic badge');
      }
    } catch (err) {
      // API call failed, use fallback
      console.warn(`Failed to load badge for league ${leagueId}:`, err);
      setBadgeUrl(FALLBACK_IMAGE);
      setHasFallback(true);
      setError('Failed to load badge, showing generic badge');
    } finally {
      setIsLoading(false);
    }
  }, [leagueId, badgeUrl, isLoading]);

  return {
    badgeUrl,
    isLoading,
    error,
    loadBadge,
    hasFallback
  };
};
