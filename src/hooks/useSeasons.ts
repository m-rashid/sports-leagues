import { useQuery } from '@tanstack/react-query';
import { apiService } from '../services/api';
import { QUERY_KEYS, CACHE_TIMES } from '../constants/queryKeys';

export const useSeasons = (leagueId: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: QUERY_KEYS.SEASONS(leagueId),
    queryFn: () => apiService.getSeasons(leagueId),
    enabled: enabled && !!leagueId,
    staleTime: CACHE_TIMES.VERY_LONG,
    gcTime: 2 * CACHE_TIMES.VERY_LONG,
    select: (data) => {
      return data.seasons || [];
    },
  });
};
