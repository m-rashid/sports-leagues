export interface League {
  idLeague: string;
  strLeague: string;
  strSport: string;
  strLeagueAlternate: string;
}

export interface LeaguesResponse {
  leagues: League[];
}

export interface Season {
  strSeason: string;
}

export interface SeasonsResponse {
  seasons: Season[];
}

export interface LeagueDetails {
  idLeague: string;
  strLeague: string;
  strSport: string;
  strLeagueAlternate: string;
  strBadge?: string;
  strLogo?: string;
  strTrophy?: string;
  strCountry?: string;
}

export interface LeagueDetailsResponse {
  leagues: LeagueDetails[];
}
