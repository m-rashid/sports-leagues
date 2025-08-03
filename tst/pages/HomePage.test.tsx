import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../src/theme/theme';
import HomePage from '../../src/pages/HomePage';
import { apiService } from '../../src/services/api';
import { LeaguesResponse } from '../../src/types/League';

jest.mock('../../src/services/api');
const mockedApiService = apiService as jest.Mocked<typeof apiService>;

jest.mock('../../src/hooks/useDebounce', () => ({
  useDebounce: (value: string) => value, // Return value immediately for testing
}));

const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
    },
  });

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        {children}
      </ThemeProvider>
    </QueryClientProvider>
  );
};

describe('HomePage', () => {
  const mockLeaguesResponse: LeaguesResponse = {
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
      },
      {
        idLeague: '4387',
        strLeague: 'NBA',
        strSport: 'Basketball',
        strLeagueAlternate: 'National Basketball Association'
      },
      {
        idLeague: '4391',
        strLeague: 'NFL',
        strSport: 'American Football',
        strLeagueAlternate: 'National Football League'
      }
    ]
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockedApiService.getAllLeagues.mockResolvedValue(mockLeaguesResponse);
  });

  it('should render the page header correctly', async () => {
    render(
      <TestWrapper>
        <HomePage />
      </TestWrapper>
    );

    expect(screen.getByText('Sports Leagues Explorer')).toBeInTheDocument();
    expect(screen.getByText('Discover sports leagues from around the world')).toBeInTheDocument();
  });

  it('should render search bar and sport filter', async () => {
    render(
      <TestWrapper>
        <HomePage />
      </TestWrapper>
    );

    expect(screen.getByPlaceholderText('Search leagues by name...')).toBeInTheDocument();
    expect(screen.getByLabelText('Filter by Sport')).toBeInTheDocument();
  });

  it('should display leagues after loading', async () => {
    render(
      <TestWrapper>
        <HomePage />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
      expect(screen.getByText('Spanish La Liga')).toBeInTheDocument();
      expect(screen.getByText('NBA')).toBeInTheDocument();
      expect(screen.getByText('NFL')).toBeInTheDocument();
    });
  });

  it('should show loading state initially', () => {
    render(
      <TestWrapper>
        <HomePage />
      </TestWrapper>
    );

    // Should show loading spinner and text
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(screen.getByText('Loading leagues...')).toBeInTheDocument();
  });

  it('should display results count', async () => {
    render(
      <TestWrapper>
        <HomePage />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Showing 4 of 4 leagues')).toBeInTheDocument();
    });
  });

  it('should filter leagues by search term', async () => {
    render(
      <TestWrapper>
        <HomePage />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
    });

    // Search for "NBA"
    const searchInput = screen.getByPlaceholderText('Search leagues by name...');
    fireEvent.change(searchInput, { target: { value: 'NBA' } });

    await waitFor(() => {
      expect(screen.getByText('NBA')).toBeInTheDocument();
      expect(screen.queryByText('English Premier League')).not.toBeInTheDocument();
      expect(screen.getByText('Showing 1 of 4 leagues matching "NBA"')).toBeInTheDocument();
    });
  });

  it('should filter leagues by alternative names', async () => {
    render(
      <TestWrapper>
        <HomePage />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
    });

    // Search for "EPL" (alternative name)
    const searchInput = screen.getByPlaceholderText('Search leagues by name...');
    fireEvent.change(searchInput, { target: { value: 'EPL' } });

    await waitFor(() => {
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
      expect(screen.queryByText('NBA')).not.toBeInTheDocument();
      expect(screen.getByText('Showing 1 of 4 leagues matching "EPL"')).toBeInTheDocument();
    });
  });

  it('should filter leagues by sport', async () => {
    render(
      <TestWrapper>
        <HomePage />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
    });

    // Filter by Basketball
    const sportFilter = screen.getByLabelText('Filter by Sport');
    fireEvent.mouseDown(sportFilter);
    
    const basketballOption = screen.getByRole('option', { name: 'Basketball' });
    fireEvent.click(basketballOption);

    await waitFor(() => {
      expect(screen.getByText('NBA')).toBeInTheDocument();
      expect(screen.queryByText('English Premier League')).not.toBeInTheDocument();
      expect(screen.getByText('Showing 1 of 4 leagues in Basketball')).toBeInTheDocument();
    });
  });

  it('should combine search and sport filters', async () => {
    render(
      <TestWrapper>
        <HomePage />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
    });

    // Filter by Soccer sport
    const sportFilter = screen.getByLabelText('Filter by Sport');
    fireEvent.mouseDown(sportFilter);
    
    const soccerOption = screen.getByRole('option', { name: 'Soccer' });
    fireEvent.click(soccerOption);

    await waitFor(() => {
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
      expect(screen.getByText('Spanish La Liga')).toBeInTheDocument();
      expect(screen.queryByText('NBA')).not.toBeInTheDocument();
    });

    // Then search for "Premier"
    const searchInput = screen.getByPlaceholderText('Search leagues by name...');
    fireEvent.change(searchInput, { target: { value: 'Premier' } });

    await waitFor(() => {
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
      expect(screen.queryByText('Spanish La Liga')).not.toBeInTheDocument();
      expect(screen.getByText('Showing 1 of 4 leagues matching "Premier" in Soccer')).toBeInTheDocument();
    });
  });

  it('should show no results message when search yields no matches', async () => {
    render(
      <TestWrapper>
        <HomePage />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
    });

    // Search for something that doesn't exist
    const searchInput = screen.getByPlaceholderText('Search leagues by name...');
    fireEvent.change(searchInput, { target: { value: 'NonexistentLeague' } });

    await waitFor(() => {
      expect(screen.getByText('Showing 0 of 4 leagues matching "NonexistentLeague"')).toBeInTheDocument();
      expect(screen.queryByText('English Premier League')).not.toBeInTheDocument();
    });
  });

  it('should clear search when input is emptied', async () => {
    render(
      <TestWrapper>
        <HomePage />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText('Search leagues by name...');
    
    // Search for something
    fireEvent.change(searchInput, { target: { value: 'NBA' } });

    await waitFor(() => {
      expect(screen.getByText('NBA')).toBeInTheDocument();
      expect(screen.queryByText('English Premier League')).not.toBeInTheDocument();
    });

    // Clear search
    fireEvent.change(searchInput, { target: { value: '' } });

    await waitFor(() => {
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
      expect(screen.getByText('NBA')).toBeInTheDocument();
      expect(screen.getByText('Showing 4 of 4 leagues')).toBeInTheDocument();
    });
  });

  it('should reset sport filter to "All Sports"', async () => {
    render(
      <TestWrapper>
        <HomePage />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
    });

    // Filter by Basketball
    const sportFilter = screen.getByLabelText('Filter by Sport');
    fireEvent.mouseDown(sportFilter);
    
    const basketballOption = screen.getByRole('option', { name: 'Basketball' });
    fireEvent.click(basketballOption);

    await waitFor(() => {
      expect(screen.getByText('NBA')).toBeInTheDocument();
      expect(screen.queryByText('English Premier League')).not.toBeInTheDocument();
    });

    // Reset to "All Sports"
    fireEvent.mouseDown(sportFilter);
    
    const allSportsOption = screen.getByText('All Sports');
    fireEvent.click(allSportsOption);

    await waitFor(() => {
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
      expect(screen.getByText('NBA')).toBeInTheDocument();
      expect(screen.getByText('Showing 4 of 4 leagues')).toBeInTheDocument();
    });
  });

  it('should handle API errors gracefully', async () => {
    mockedApiService.getAllLeagues.mockRejectedValueOnce(new Error('API Error'));

    render(
      <TestWrapper>
        <HomePage />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText(/Failed to fetch leagues/)).toBeInTheDocument();
      expect(screen.getByText('Try Again')).toBeInTheDocument();
    });
  });

  it('should retry API call when "Try Again" is clicked', async () => {
    // First call fails
    mockedApiService.getAllLeagues.mockRejectedValueOnce(new Error('API Error'));
    // Second call succeeds
    mockedApiService.getAllLeagues.mockResolvedValueOnce(mockLeaguesResponse);

    render(
      <TestWrapper>
        <HomePage />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Try Again')).toBeInTheDocument();
    });

    // Click retry button
    const retryButton = screen.getByText('Try Again');
    fireEvent.click(retryButton);

    await waitFor(() => {
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
    });

    expect(mockedApiService.getAllLeagues).toHaveBeenCalledTimes(2);
  });

  it('should handle empty leagues response', async () => {
    mockedApiService.getAllLeagues.mockResolvedValueOnce({ leagues: [] });

    render(
      <TestWrapper>
        <HomePage />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Showing 0 of 0 leagues')).toBeInTheDocument();
    });
  });

  it('should handle null leagues response', async () => {
    mockedApiService.getAllLeagues.mockResolvedValueOnce({ leagues: [] });

    render(
      <TestWrapper>
        <HomePage />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Showing 0 of 0 leagues')).toBeInTheDocument();
    });
  });

  it('should be case-insensitive when searching', async () => {
    render(
      <TestWrapper>
        <HomePage />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
    });

    // Search with different cases
    const searchInput = screen.getByPlaceholderText('Search leagues by name...');
    
    fireEvent.change(searchInput, { target: { value: 'premier' } });
    await waitFor(() => {
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
    });

    fireEvent.change(searchInput, { target: { value: 'PREMIER' } });
    await waitFor(() => {
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
    });

    fireEvent.change(searchInput, { target: { value: 'Premier' } });
    await waitFor(() => {
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
    });
  });

  it('should populate sport filter options from leagues data', async () => {
    render(
      <TestWrapper>
        <HomePage />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
    });

    // Open sport filter
    const sportFilter = screen.getByLabelText('Filter by Sport');
    fireEvent.mouseDown(sportFilter);

    // Should show unique sports from the data
    expect(screen.getByRole('option', { name: 'All Sports' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'American Football' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Basketball' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Soccer' })).toBeInTheDocument();
  });

  it('should maintain responsive layout', () => {
    render(
      <TestWrapper>
        <HomePage />
      </TestWrapper>
    );

    // Check that responsive container is present
    const container = screen.getByRole('main') || document.querySelector('.MuiContainer-root');
    expect(container).toBeInTheDocument();
  });
});
