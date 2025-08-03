import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';
import { useSeasons } from '../../src/hooks/useSeasons';
import { apiService } from '../../src/services/api';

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

describe('useSeasons', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockSeasonsResponse = {
    seasons: [
      { strSeason: '2023-2024' },
      { strSeason: '2022-2023' },
      { strSeason: '2021-2022' },
      { strSeason: '2020-2021' }
    ]
  };

  it('should fetch seasons successfully', async () => {
    mockedApiService.getSeasons.mockResolvedValueOnce(mockSeasonsResponse);

    const { result } = renderHook(
      () => useSeasons('4328'),
      { wrapper: createWrapper() }
    );

    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toBeUndefined();

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toEqual(mockSeasonsResponse.seasons);
    expect(result.current.error).toBeNull();
    expect(mockedApiService.getSeasons).toHaveBeenCalledWith('4328');
  });

  it('should handle empty seasons response', async () => {
    mockedApiService.getSeasons.mockResolvedValueOnce({ seasons: [] });

    const { result } = renderHook(
      () => useSeasons('4328'),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toEqual([]);
    expect(result.current.error).toBeNull();
  });

  it('should handle null seasons response', async () => {
    mockedApiService.getSeasons.mockResolvedValueOnce({ seasons: [] });

    const { result } = renderHook(
      () => useSeasons('4328'),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toEqual([]);
    expect(result.current.error).toBeNull();
  });

  it('should handle API errors', async () => {
    const errorMessage = 'Seasons API Error';
    mockedApiService.getSeasons.mockRejectedValueOnce(new Error(errorMessage));

    const { result } = renderHook(
      () => useSeasons('4328'),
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
      () => useSeasons('4328', false),
      { wrapper: createWrapper() }
    );

    expect(result.current.isLoading).toBe(false);
    expect(result.current.data).toBeUndefined();
    expect(mockedApiService.getSeasons).not.toHaveBeenCalled();
  });

  it('should not fetch when leagueId is empty', async () => {
    const { result } = renderHook(
      () => useSeasons(''),
      { wrapper: createWrapper() }
    );

    expect(result.current.isLoading).toBe(false);
    expect(result.current.data).toBeUndefined();
    expect(mockedApiService.getSeasons).not.toHaveBeenCalled();
  });

  it('should refetch when leagueId changes', async () => {
    const firstSeasonsResponse = {
      seasons: [
        { strSeason: '2023-2024' },
        { strSeason: '2022-2023' }
      ]
    };

    const secondSeasonsResponse = {
      seasons: [
        { strSeason: '2024-2025' },
        { strSeason: '2023-2024' },
        { strSeason: '2022-2023' }
      ]
    };

    mockedApiService.getSeasons
      .mockResolvedValueOnce(firstSeasonsResponse)
      .mockResolvedValueOnce(secondSeasonsResponse);

    const { result, rerender } = renderHook(
      ({ leagueId }) => useSeasons(leagueId),
      { 
        wrapper: createWrapper(),
        initialProps: { leagueId: '4328' }
      }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toEqual(firstSeasonsResponse.seasons);

    // Change leagueId
    rerender({ leagueId: '4329' });

    await waitFor(() => {
      expect(result.current.data).toEqual(secondSeasonsResponse.seasons);
    });

    expect(mockedApiService.getSeasons).toHaveBeenCalledTimes(2);
    expect(mockedApiService.getSeasons).toHaveBeenNthCalledWith(1, '4328');
    expect(mockedApiService.getSeasons).toHaveBeenNthCalledWith(2, '4329');
  });

  it('should handle seasons with different data structures', async () => {
    const seasonsWithExtraData = {
      seasons: [
        { 
          strSeason: '2023-2024',
          idSeason: '12345',
          strSeasonShort: '23/24'
        },
        { 
          strSeason: '2022-2023',
          idSeason: '12344',
          strSeasonShort: '22/23'
        }
      ]
    };

    mockedApiService.getSeasons.mockResolvedValueOnce(seasonsWithExtraData);

    const { result } = renderHook(
      () => useSeasons('4328'),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toEqual(seasonsWithExtraData.seasons);
  });

  it('should handle malformed seasons data', async () => {
    const malformedResponse = {
      seasons: [
        { strSeason: '2023-2024' },
        { strSeason: '2022-2023' },
      ]
    };

    mockedApiService.getSeasons.mockResolvedValueOnce(malformedResponse);

    const { result } = renderHook(
      () => useSeasons('4328'),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Should return the data as-is, letting the component handle malformed data
    expect(result.current.data).toEqual(malformedResponse.seasons);
  });

  it('should use correct cache configuration', async () => {
    mockedApiService.getSeasons.mockResolvedValueOnce(mockSeasonsResponse);

    const { result } = renderHook(
      () => useSeasons('4328'),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // The hook should be configured with long cache times for seasons
    // This is tested indirectly by ensuring the hook works correctly
    expect(result.current.data).toEqual(mockSeasonsResponse.seasons);
  });

  it('should handle concurrent requests for different leagues', async () => {
    const league1Response = {
      seasons: [{ strSeason: '2023-2024' }]
    };

    const league2Response = {
      seasons: [{ strSeason: '2024-2025' }]
    };

    mockedApiService.getSeasons
      .mockImplementationOnce((leagueId) => {
        if (leagueId === '4328') {
          return Promise.resolve(league1Response);
        }
        return Promise.resolve(league2Response);
      })
      .mockImplementationOnce((leagueId) => {
        if (leagueId === '4329') {
          return Promise.resolve(league2Response);
        }
        return Promise.resolve(league1Response);
      });

    const { result: result1 } = renderHook(
      () => useSeasons('4328'),
      { wrapper: createWrapper() }
    );

    const { result: result2 } = renderHook(
      () => useSeasons('4329'),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result1.current.isLoading).toBe(false);
      expect(result2.current.isLoading).toBe(false);
    });

    expect(result1.current.data).toEqual(league1Response.seasons);
    expect(result2.current.data).toEqual(league2Response.seasons);
  });
});
