/**
 * Query keys for React Query caching
 * Centralized location for all query keys to ensure consistency
 * and avoid typos across the application
 */

export const QUERY_KEYS = {
  // Leagues related queries
  LEAGUES: ['leagues'] as const,
  LEAGUE_DETAILS: (leagueId: string) => ['leagueDetails', leagueId] as const,
  SEASONS: (leagueId: string) => ['seasons', leagueId] as const,
} as const;

/**
 * Cache time constants in milliseconds
 */
export const CACHE_TIMES = {
  // Short cache for frequently changing data
  SHORT: 5 * 60 * 1000, // 5 minutes
  
  // Medium cache for moderately stable data
  MEDIUM: 30 * 60 * 1000, // 30 minutes
  
  // Long cache for stable data
  LONG: 60 * 60 * 1000, // 1 hour
  
  // Very long cache for rarely changing data
  VERY_LONG: 24 * 60 * 60 * 1000, // 24 hours
} as const;
