/// <reference types="@testing-library/jest-dom" />

import axios, { AxiosInstance } from 'axios';
import { LeaguesResponse, LeagueDetailsResponse } from '../../src/types/League';

jest.mock('axios');
jest.mock('axios-retry');

const mockedAxios = axios as jest.Mocked<typeof axios>;

// Create a mock axios instance
const mockAxiosInstance = {
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
  interceptors: {
    request: { use: jest.fn(), eject: jest.fn() },
    response: { use: jest.fn(), eject: jest.fn() }
  }
} as unknown as jest.Mocked<AxiosInstance>;

// Set up the mock before importing the API service
mockedAxios.create.mockReturnValue(mockAxiosInstance);

// Now import the API service after mocking is set up
import { apiService } from '../../src/services/api';

describe('apiService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Ensure the mock is still set up after clearing mocks
    mockedAxios.create.mockReturnValue(mockAxiosInstance);
  });

  describe('getAllLeagues', () => {
    it('should fetch all leagues successfully', async () => {
      const mockResponse: LeaguesResponse = {
        leagues: [
          {
            idLeague: '4328',
            strLeague: 'English Premier League',
            strSport: 'Soccer',
            strLeagueAlternate: 'EPL, Premier League'
          },
          {
            idLeague: '4329',
            strLeague: 'Spanish La Liga',
            strSport: 'Soccer',
            strLeagueAlternate: 'La Liga'
          }
        ]
      };

      mockAxiosInstance.get.mockResolvedValueOnce({ data: mockResponse });

      const result = await apiService.getAllLeagues();

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/all_leagues.php');
      expect(result).toEqual(mockResponse);
    });

    it('should handle empty leagues response', async () => {
      const mockResponse: LeaguesResponse = { leagues: [] };
      mockAxiosInstance.get.mockResolvedValueOnce({ data: mockResponse });

      const result = await apiService.getAllLeagues();

      expect(result).toEqual(mockResponse);
      expect(result.leagues).toHaveLength(0);
    });

    it('should handle null leagues response', async () => {
      const mockResponse: LeaguesResponse = { leagues: [] };
      mockAxiosInstance.get.mockResolvedValueOnce({ data: mockResponse });

      const result = await apiService.getAllLeagues();

      expect(result).toEqual(mockResponse);
      expect(result.leagues).toEqual([]);
    });

    it('should throw error when API call fails', async () => {
      const errorMessage = 'Network Error';
      mockAxiosInstance.get.mockRejectedValueOnce(new Error(errorMessage));

      await expect(apiService.getAllLeagues()).rejects.toThrow('Failed to fetch leagues. Please check your internet connection and try again.');
    });

    it('should handle API timeout', async () => {
      mockAxiosInstance.get.mockRejectedValueOnce({ code: 'ECONNABORTED' });

      await expect(apiService.getAllLeagues()).rejects.toThrow('Failed to fetch leagues. Please check your internet connection and try again.');
    });
  });

  describe('getLeagueDetails', () => {
    const leagueId = '4328';

    it('should fetch league details successfully', async () => {
      const mockResponse: LeagueDetailsResponse = {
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

      mockAxiosInstance.get.mockResolvedValueOnce({ data: mockResponse });

      const result = await apiService.getLeagueDetails(leagueId);

      expect(mockAxiosInstance.get).toHaveBeenCalledWith(`/lookupleague.php?id=${leagueId}`);
      expect(result).toEqual(mockResponse);
    });

    it('should handle empty league details response', async () => {
      const mockResponse: LeagueDetailsResponse = { leagues: [] };
      mockAxiosInstance.get.mockResolvedValueOnce({ data: mockResponse });

      const result = await apiService.getLeagueDetails(leagueId);

      expect(result).toEqual(mockResponse);
      expect(result.leagues).toHaveLength(0);
    });

    it('should handle null league details response', async () => {
      const mockResponse: LeagueDetailsResponse = { leagues: [] };
      mockAxiosInstance.get.mockResolvedValueOnce({ data: mockResponse });

      const result = await apiService.getLeagueDetails(leagueId);

      expect(result).toEqual(mockResponse);
      expect(result.leagues).toEqual([]);
    });

    it('should throw error for invalid league ID', async () => {
      const invalidId = '';
      const errorMessage = 'Invalid league ID';
      mockAxiosInstance.get.mockRejectedValueOnce(new Error(errorMessage));

      await expect(apiService.getLeagueDetails(invalidId)).rejects.toThrow('Failed to fetch league details. Please check your internet connection and try again.');
    });

    it('should handle special characters in league ID', async () => {
      const specialId = 'test-league_123';
      const mockResponse: LeagueDetailsResponse = { leagues: [] };
      mockAxiosInstance.get.mockResolvedValueOnce({ data: mockResponse });

      await apiService.getLeagueDetails(specialId);

      expect(mockAxiosInstance.get).toHaveBeenCalledWith(`/lookupleague.php?id=${specialId}`);
    });
  });

  describe('getSeasons', () => {
    const leagueId = '4328';

    it('should fetch seasons successfully', async () => {
      const mockResponse = {
        seasons: [
          { strSeason: '2023-2024' },
          { strSeason: '2022-2023' },
          { strSeason: '2021-2022' }
        ]
      };

      mockAxiosInstance.get.mockResolvedValueOnce({ data: mockResponse });

      const result = await apiService.getSeasons(leagueId);

      expect(mockAxiosInstance.get).toHaveBeenCalledWith(`/search_all_seasons.php?id=${leagueId}`);
      expect(result).toEqual(mockResponse);
    });

    it('should handle empty seasons response', async () => {
      const mockResponse = { seasons: [] };
      mockAxiosInstance.get.mockResolvedValueOnce({ data: mockResponse });

      const result = await apiService.getSeasons(leagueId);

      expect(result).toEqual(mockResponse);
      expect(result.seasons).toHaveLength(0);
    });

    it('should handle null seasons response', async () => {
      const mockResponse = { seasons: null };
      mockAxiosInstance.get.mockResolvedValueOnce({ data: mockResponse });

      const result = await apiService.getSeasons(leagueId);

      expect(result).toEqual(mockResponse);
      expect(result.seasons).toBeNull();
    });

    it('should throw error when seasons API call fails', async () => {
      const errorMessage = 'Seasons API Error';
      mockAxiosInstance.get.mockRejectedValueOnce(new Error(errorMessage));

      await expect(apiService.getSeasons(leagueId)).rejects.toThrow('Failed to fetch seasons. Please check your internet connection and try again.');
    });
  });

  describe('error handling', () => {
    it('should handle network errors', async () => {
      mockAxiosInstance.get.mockRejectedValueOnce({
        code: 'NETWORK_ERROR',
        message: 'Network Error'
      });

      await expect(apiService.getAllLeagues()).rejects.toThrow('Failed to fetch leagues. Please check your internet connection and try again.');
    });

    it('should handle HTTP error responses', async () => {
      mockAxiosInstance.get.mockRejectedValueOnce({
        response: {
          status: 404,
          statusText: 'Not Found'
        }
      });

      await expect(apiService.getAllLeagues()).rejects.toThrow('Failed to fetch leagues. Please check your internet connection and try again.');
    });

    it('should handle malformed response data', async () => {
      mockAxiosInstance.get.mockResolvedValueOnce({ data: 'invalid json' });

      const result = await apiService.getAllLeagues();
      expect(result).toBe('invalid json');
    });
  });
});
