import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';
import { useLeagueDetails, useLeagueDetailsForThumbnail } from '../../src/hooks/useLeagueDetails';
import { apiService } from '../../src/services/api';
import { LeagueDetailsResponse } from '../../src/types/League';

// Mock the API service
jest.mock('../../src/services/api');
const mockedApiService = apiService as jest.Mocked<typeof apiService>;

// Create a test wrapper with QueryClient
const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
    },
  });

  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

describe('useLeagueDetails', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockLeagueDetailsResponse: LeagueDetailsResponse = {
    leagues: [
      {
        idLeague: '4328',
        strLeague: 'English Premier League',
        strSport: 'Soccer',
        strLeagueAlternate: 'EPL, Premier League',
        strBadge: 'https://www.thesportsdb.com/images/media/league/badge/premier-league.png',
        strLogo: 'https://www.thesportsdb.com/images/media/league/logo/premier-league.png',
        strTrophy: 'https://www.thesportsdb.com/images/media/league/trophy/premier-league.png',
      }
    ]
  };

  it('should fetch league details successfully', async () => {
    mockedApiService.getLeagueDetails.mockResolvedValueOnce(mockLeagueDetailsResponse);

    const { result } = renderHook(
      () => useLeagueDetails('4328'),
      { wrapper: createWrapper() }
    );

    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toBeUndefined();

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toEqual(mockLeagueDetailsResponse.leagues[0]);
    expect(result.current.error).toBeNull();
    expect(mockedApiService.getLeagueDetails).toHaveBeenCalledWith('4328');
  });

  it('should handle empty leagues response', async () => {
    mockedApiService.getLeagueDetails.mockResolvedValueOnce({ leagues: [] });

    const { result } = renderHook(
      () => useLeagueDetails('4328'),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toBe(null);
    expect(result.current.error).toBeNull();
  });

  it('should handle null leagues response', async () => {
    mockedApiService.getLeagueDetails.mockResolvedValueOnce({ leagues: [] });

    const { result } = renderHook(
      () => useLeagueDetails('4328'),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toBe(null);
    expect(result.current.error).toBeNull();
  });

  it('should handle API errors', async () => {
    const errorMessage = 'API Error';
    mockedApiService.getLeagueDetails.mockRejectedValueOnce(new Error(errorMessage));

    const { result } = renderHook(
      () => useLeagueDetails('4328'),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toBeUndefined();
    expect(result.current.error).toBeInstanceOf(Error);
  });

  it('should not fetch when enabled is false', async () => {
    const { result } = renderHook(
      () => useLeagueDetails('4328', false),
      { wrapper: createWrapper() }
    );

    expect(result.current.isLoading).toBe(false);
    expect(result.current.data).toBeUndefined();
    expect(mockedApiService.getLeagueDetails).not.toHaveBeenCalled();
  });

  it('should not fetch when leagueId is empty', async () => {
    const { result } = renderHook(
      () => useLeagueDetails(''),
      { wrapper: createWrapper() }
    );

    expect(result.current.isLoading).toBe(false);
    expect(result.current.data).toBeUndefined();
    expect(mockedApiService.getLeagueDetails).not.toHaveBeenCalled();
  });

  it('should refetch when leagueId changes', async () => {
    mockedApiService.getLeagueDetails
      .mockResolvedValueOnce(mockLeagueDetailsResponse)
      .mockResolvedValueOnce({
        leagues: [{
          ...mockLeagueDetailsResponse.leagues[0],
          idLeague: '4329',
          strLeague: 'Spanish La Liga'
        }]
      });

    const { result, rerender } = renderHook(
      ({ leagueId }) => useLeagueDetails(leagueId),
      { 
        wrapper: createWrapper(),
        initialProps: { leagueId: '4328' }
      }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data?.strLeague).toBe('English Premier League');

    // Change leagueId
    rerender({ leagueId: '4329' });

    await waitFor(() => {
      expect(result.current.data?.strLeague).toBe('Spanish La Liga');
    });

    expect(mockedApiService.getLeagueDetails).toHaveBeenCalledTimes(2);
    expect(mockedApiService.getLeagueDetails).toHaveBeenNthCalledWith(1, '4328');
    expect(mockedApiService.getLeagueDetails).toHaveBeenNthCalledWith(2, '4329');
  });
});

describe('useLeagueDetailsForThumbnail', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockLeagueDetailsResponse: LeagueDetailsResponse = {
    leagues: [
      {
        idLeague: '4328',
        strLeague: 'English Premier League',
        strSport: 'Soccer',
        strLeagueAlternate: 'EPL, Premier League',
        strBadge: 'https://www.thesportsdb.com/images/media/league/badge/premier-league.png',
        strLogo: 'https://www.thesportsdb.com/images/media/league/logo/premier-league.png',
        strTrophy: 'https://www.thesportsdb.com/images/media/league/trophy/premier-league.png',
      }
    ]
  };

  it('should return thumbnail data with badge URL', async () => {
    mockedApiService.getLeagueDetails.mockResolvedValueOnce(mockLeagueDetailsResponse);

    const { result } = renderHook(
      () => useLeagueDetailsForThumbnail('4328'),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toEqual({
      league: mockLeagueDetailsResponse.leagues[0],
      thumbnailUrl: 'https://www.thesportsdb.com/images/media/league/badge/premier-league.png'
    });
  });

  it('should fallback to logo when badge is not available', async () => {
    const responseWithoutBadge: LeagueDetailsResponse = {
      leagues: [{
        ...mockLeagueDetailsResponse.leagues[0],
        strBadge: null,
        strLogo: 'https://www.thesportsdb.com/images/media/league/logo/premier-league.png'
      }]
    };

    mockedApiService.getLeagueDetails.mockResolvedValueOnce(responseWithoutBadge);

    const { result } = renderHook(
      () => useLeagueDetailsForThumbnail('4328'),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data?.thumbnailUrl).toBe(
      'https://www.thesportsdb.com/images/media/league/logo/premier-league.png'
    );
  });

  it('should fallback to trophy when badge and logo are not available', async () => {
    const responseWithoutBadgeAndLogo: LeagueDetailsResponse = {
      leagues: [{
        ...mockLeagueDetailsResponse.leagues[0],
        strBadge: undefined,
        strLogo: undefined,
        strTrophy: 'https://www.thesportsdb.com/images/media/league/trophy/premier-league.png'
      }]
    };

    mockedApiService.getLeagueDetails.mockResolvedValueOnce(responseWithoutBadgeAndLogo);

    const { result } = renderHook(
      () => useLeagueDetailsForThumbnail('4328'),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data?.thumbnailUrl).toBe(
      'https://www.thesportsdb.com/images/media/league/trophy/premier-league.png'
    );
  });

  it('should return null thumbnail URL when no images are available', async () => {
    const responseWithoutImages: LeagueDetailsResponse = {
      leagues: [{
        ...mockLeagueDetailsResponse.leagues[0],
        strBadge: undefined,
        strLogo: undefined,
        strTrophy: undefined
      }]
    };

    mockedApiService.getLeagueDetails.mockResolvedValueOnce(responseWithoutImages);

    const { result } = renderHook(
      () => useLeagueDetailsForThumbnail('4328'),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data?.thumbnailUrl).toBe(null);
  });

  it('should handle empty leagues response', async () => {
    mockedApiService.getLeagueDetails.mockResolvedValueOnce({ leagues: [] });

    const { result } = renderHook(
      () => useLeagueDetailsForThumbnail('4328'),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toEqual({
      league: null,
      thumbnailUrl: null
    });
  });

  it('should handle null leagues response', async () => {
    mockedApiService.getLeagueDetails.mockResolvedValueOnce({ leagues: [] });

    const { result } = renderHook(
      () => useLeagueDetailsForThumbnail('4328'),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toEqual({
      league: null,
      thumbnailUrl: null
    });
  });
});
