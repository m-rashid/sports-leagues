import axios, { AxiosInstance, AxiosResponse } from 'axios';
import axiosRetry from 'axios-retry';
import { LeaguesResponse, SeasonsResponse, LeagueDetailsResponse } from '../types/League';

const BASE_URL = 'https://www.thesportsdb.com/api/v1/json/3';

const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: BASE_URL,
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Configure retry logic with exponential backoff
  axiosRetry(client, {
    retries: 3,
    retryDelay: axiosRetry.exponentialDelay,
    retryCondition: (error) => {
      return axiosRetry.isNetworkOrIdempotentRequestError(error) ||
             (error.response?.status !== undefined && error.response.status >= 500);
    },
    onRetry: (retryCount, error, requestConfig) => {
      console.warn(`API retry attempt ${retryCount} for ${requestConfig.url}:`, error.message);
    },
  });

  return client;
};

const apiClient = createApiClient();

export const apiService = {
  async getAllLeagues(): Promise<LeaguesResponse> {
    try {
      const response: AxiosResponse<LeaguesResponse> = await apiClient.get('/all_leagues.php');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch leagues after retries:', error);
      throw new Error('Failed to fetch leagues. Please check your internet connection and try again.');
    }
  },

  async getSeasons(leagueId: string): Promise<SeasonsResponse> {
    try {
      const response: AxiosResponse<SeasonsResponse> = await apiClient.get(`/search_all_seasons.php?id=${leagueId}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch seasons for league ${leagueId} after retries:`, error);
      throw new Error('Failed to fetch seasons. Please check your internet connection and try again.');
    }
  },

  async getLeagueDetails(leagueId: string): Promise<LeagueDetailsResponse> {
    try {
      const response: AxiosResponse<LeagueDetailsResponse> = await apiClient.get(`/lookupleague.php?id=${leagueId}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch league details for ${leagueId} after retries:`, error);
      throw new Error('Failed to fetch league details. Please check your internet connection and try again.');
    }
  }
};
