import { useQuery } from '@tanstack/react-query';
import { apiService } from '../services/api';

export const useLeagueDetails = (leagueId: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['leagueDetails', leagueId],
    queryFn: () => apiService.getLeagueDetails(leagueId),
    enabled: enabled && !!leagueId,
    staleTime: 60 * 60 * 1000, // 1 hour
    gcTime: 2 * 60 * 60 * 1000, // 2 hours
    select: (data) => {
      return data.leagues && data.leagues.length > 0 ? data.leagues[0] : null;
    },
  });
};

export const useLeagueDetailsForThumbnail = (leagueId: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['leagueDetails', leagueId],
    queryFn: () => apiService.getLeagueDetails(leagueId),
    enabled: enabled && !!leagueId,
    staleTime: 60 * 60 * 1000, // 1 hour
    gcTime: 2 * 60 * 60 * 1000, // 2 hours
    select: (data) => {
      if (data.leagues && data.leagues.length > 0) {
        const league = data.leagues[0];
        return {
          league,
          thumbnailUrl: league.strBadge || league.strLogo || league.strTrophy || null,
        };
      }
      return { league: null, thumbnailUrl: null };
    },
  });
};
