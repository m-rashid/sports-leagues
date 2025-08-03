import { LeaguesResponse, SeasonsResponse, LeagueDetailsResponse } from '../types/League';

const BASE_URL = 'https://www.thesportsdb.com/api/v1/json/3';

export const apiService = {
  async getAllLeagues(): Promise<LeaguesResponse> {
    const response = await fetch(`${BASE_URL}/all_leagues.php`);
    if (!response.ok) {
      throw new Error('Failed to fetch leagues');
    }
    return response.json();
  },

  async getSeasons(leagueId: string): Promise<SeasonsResponse> {
    const response = await fetch(`${BASE_URL}/search_all_seasons.php?id=${leagueId}`);
    if (!response.ok) {
      throw new Error('Failed to fetch seasons');
    }
    return response.json();
  },

  async getLeagueDetails(leagueId: string): Promise<LeagueDetailsResponse> {
    const response = await fetch(`${BASE_URL}/lookupleague.php?id=${leagueId}`);
    if (!response.ok) {
      throw new Error('Failed to fetch league details');
    }
    return response.json();
  }
};
