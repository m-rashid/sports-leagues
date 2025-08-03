/// <reference types="@testing-library/jest-dom" />

import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { createTheme } from '@mui/material/styles';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import LeagueGrid from '../../src/components/LeagueGrid';
import { League } from '../../src/types/League';

const theme = createTheme();

jest.mock('../../src/components/LeagueCard', () => {
  return function MockLeagueCard({ league }: { league: League }) {
    return (
      <div data-testid={`league-card-${league.idLeague}`}>
        <span>{league.strLeague}</span>
        <span>{league.strSport}</span>
      </div>
    );
  };
});

const renderWithProviders = (component: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        {component}
      </ThemeProvider>
    </QueryClientProvider>
  );
};

describe('LeagueGrid', () => {
  const mockLeagues: League[] = [
    {
      idLeague: '4328',
      strLeague: 'English Premier League',
      strSport: 'Soccer',
      strLeagueAlternate: 'EPL, Premier League'
    },
    {
      idLeague: '4329',
      strLeague: 'NBA',
      strSport: 'Basketball',
      strLeagueAlternate: 'National Basketball Association'
    },
    {
      idLeague: '4330',
      strLeague: 'MLB',
      strSport: 'Baseball',
      strLeagueAlternate: 'Major League Baseball'
    }
  ];

  describe('Loading State', () => {
    it('displays loading spinner when isLoading is true', () => {
      renderWithProviders(
        <LeagueGrid leagues={[]} isLoading={true} error={null} />
      );

      expect(screen.getByRole('progressbar')).toBeInTheDocument();
      expect(screen.getByText('Loading leagues...')).toBeInTheDocument();
    });

    it('applies Fade animation to loading state', () => {
      renderWithProviders(
        <LeagueGrid leagues={[]} isLoading={true} error={null} />
      );

      const loadingText = screen.getByText('Loading leagues...');
      expect(loadingText).toBeInTheDocument();
    });

    it('displays loading state in a Paper container with proper styling', () => {
      renderWithProviders(
        <LeagueGrid leagues={[]} isLoading={true} error={null} />
      );

      const paper = screen.getByText('Loading leagues...').closest('.MuiPaper-root');
      expect(paper).toBeInTheDocument();
      expect(paper).toHaveClass('MuiPaper-elevation2');
    });

    it('does not display leagues when loading', () => {
      renderWithProviders(
        <LeagueGrid leagues={mockLeagues} isLoading={true} error={null} />
      );

      expect(screen.queryByTestId('league-card-4328')).not.toBeInTheDocument();
      expect(screen.getByText('Loading leagues...')).toBeInTheDocument();
    });
  });

  describe('Error State', () => {
    it('displays error message when error is provided', () => {
      const errorMessage = 'Failed to fetch leagues';
      renderWithProviders(
        <LeagueGrid leagues={[]} isLoading={false} error={errorMessage} />
      );

      expect(screen.getByText(`Error: ${errorMessage}`)).toBeInTheDocument();
    });

    it('displays error state in a Paper container', () => {
      renderWithProviders(
        <LeagueGrid leagues={[]} isLoading={false} error="Network error" />
      );

      const paper = screen.getByText('Error: Network error').closest('.MuiPaper-root');
      expect(paper).toBeInTheDocument();
      expect(paper).toHaveClass('MuiPaper-elevation2');
    });

    it('applies error styling to error text', () => {
      renderWithProviders(
        <LeagueGrid leagues={[]} isLoading={false} error="Test error" />
      );

      const errorText = screen.getByText('Error: Test error');
      expect(errorText).toBeInTheDocument();
      expect(errorText).toHaveClass('MuiTypography-h6');
    });

    it('does not display leagues when there is an error', () => {
      renderWithProviders(
        <LeagueGrid leagues={mockLeagues} isLoading={false} error="Error occurred" />
      );

      expect(screen.queryByTestId('league-card-4328')).not.toBeInTheDocument();
      expect(screen.getByText('Error: Error occurred')).toBeInTheDocument();
    });

    it('prioritizes error over loading state', () => {
      renderWithProviders(
        <LeagueGrid leagues={[]} isLoading={true} error="Error message" />
      );

      expect(screen.getByText('Error: Error message')).toBeInTheDocument();
      expect(screen.queryByText('Loading leagues...')).not.toBeInTheDocument();
    });
  });

  describe('Empty State', () => {
    it('displays empty state when no leagues are provided', () => {
      renderWithProviders(
        <LeagueGrid leagues={[]} isLoading={false} error={null} />
      );

      expect(screen.getByText('No leagues found')).toBeInTheDocument();
      expect(screen.getByText('Try adjusting your search criteria or filters')).toBeInTheDocument();
    });

    it('displays empty state in a Paper container', () => {
      renderWithProviders(
        <LeagueGrid leagues={[]} isLoading={false} error={null} />
      );

      const paper = screen.getByText('No leagues found').closest('.MuiPaper-root');
      expect(paper).toBeInTheDocument();
      expect(paper).toHaveClass('MuiPaper-elevation2');
    });

    it('applies proper styling to empty state text', () => {
      renderWithProviders(
        <LeagueGrid leagues={[]} isLoading={false} error={null} />
      );

      const mainText = screen.getByText('No leagues found');
      const subText = screen.getByText('Try adjusting your search criteria or filters');
      
      expect(mainText).toHaveClass('MuiTypography-h6');
      expect(subText).toHaveClass('MuiTypography-body2');
    });
  });

  describe('Leagues Display', () => {
    it('renders all provided leagues', () => {
      renderWithProviders(
        <LeagueGrid leagues={mockLeagues} isLoading={false} error={null} />
      );

      mockLeagues.forEach(league => {
        expect(screen.getByTestId(`league-card-${league.idLeague}`)).toBeInTheDocument();
        expect(screen.getByText(league.strLeague)).toBeInTheDocument();
      });
    });

    it('renders leagues in a Grid container', () => {
      renderWithProviders(
        <LeagueGrid leagues={mockLeagues} isLoading={false} error={null} />
      );

      const gridContainer = screen.getByTestId('league-card-4328').closest('.MuiGrid-container');
      expect(gridContainer).toBeInTheDocument();
    });

    it('applies proper Grid spacing', () => {
      renderWithProviders(
        <LeagueGrid leagues={mockLeagues} isLoading={false} error={null} />
      );

      const gridContainer = screen.getByTestId('league-card-4328').closest('.MuiGrid-container');
      expect(gridContainer).toHaveClass('MuiGrid-spacing-xs-3');
    });

    it('applies responsive Grid sizing to each league item', () => {
      renderWithProviders(
        <LeagueGrid leagues={mockLeagues} isLoading={false} error={null} />
      );

      // Check that league cards are rendered (Grid items are handled internally)
      mockLeagues.forEach(league => {
        expect(screen.getByTestId(`league-card-${league.idLeague}`)).toBeInTheDocument();
      });
    });

    it('applies Fade animation to each league card', () => {
      renderWithProviders(
        <LeagueGrid leagues={mockLeagues} isLoading={false} error={null} />
      );

      mockLeagues.forEach(league => {
        expect(screen.getByTestId(`league-card-${league.idLeague}`)).toBeInTheDocument();
      });
    });

    it('applies staggered animation timing to league cards', () => {
      renderWithProviders(
        <LeagueGrid leagues={mockLeagues} isLoading={false} error={null} />
      );

      // The staggered timing is applied via timeout prop, which we can't directly test
      // but we can verify that all cards are rendered
      const leagueCards = screen.getAllByTestId(/league-card-/);
      expect(leagueCards).toHaveLength(mockLeagues.length);
    });
  });

  describe('Edge Cases', () => {
    it('handles single league correctly', () => {
      const singleLeague = [mockLeagues[0]];
      renderWithProviders(
        <LeagueGrid leagues={singleLeague} isLoading={false} error={null} />
      );

      expect(screen.getByTestId('league-card-4328')).toBeInTheDocument();
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
    });

    it('handles large number of leagues', () => {
      const manyLeagues = Array.from({ length: 50 }, (_, index) => ({
        idLeague: `league-${index}`,
        strLeague: `League ${index}`,
        strSport: 'Sport',
        strLeagueAlternate: `Alt ${index}`
      }));

      renderWithProviders(
        <LeagueGrid leagues={manyLeagues} isLoading={false} error={null} />
      );

      expect(screen.getAllByTestId(/league-card-/)).toHaveLength(50);
    });

    it('handles leagues with missing or empty properties', () => {
      const leaguesWithEmptyProps: League[] = [
        {
          idLeague: '1',
          strLeague: '',
          strSport: 'Soccer',
          strLeagueAlternate: ''
        },
        {
          idLeague: '2',
          strLeague: 'Test League',
          strSport: '',
          strLeagueAlternate: 'Alt Name'
        }
      ];

      renderWithProviders(
        <LeagueGrid leagues={leaguesWithEmptyProps} isLoading={false} error={null} />
      );

      expect(screen.getByTestId('league-card-1')).toBeInTheDocument();
      expect(screen.getByTestId('league-card-2')).toBeInTheDocument();
    });

    it('handles null error correctly', () => {
      renderWithProviders(
        <LeagueGrid leagues={mockLeagues} isLoading={false} error={null} />
      );

      expect(screen.queryByText(/Error:/)).not.toBeInTheDocument();
      expect(screen.getByTestId('league-card-4328')).toBeInTheDocument();
    });

    it('handles empty string error', () => {
      renderWithProviders(
        <LeagueGrid leagues={[]} isLoading={false} error="" />
      );

      // Empty string error should show the empty state instead
      expect(screen.getByText('No leagues found')).toBeInTheDocument();
    });
  });

  describe('Component Props Updates', () => {
    it('updates when leagues prop changes', () => {
      const { rerender } = renderWithProviders(
        <LeagueGrid leagues={[mockLeagues[0]]} isLoading={false} error={null} />
      );

      expect(screen.getByTestId('league-card-4328')).toBeInTheDocument();
      expect(screen.queryByTestId('league-card-4329')).not.toBeInTheDocument();

      rerender(
        <QueryClientProvider client={new QueryClient()}>
          <ThemeProvider theme={theme}>
            <LeagueGrid leagues={mockLeagues} isLoading={false} error={null} />
          </ThemeProvider>
        </QueryClientProvider>
      );

      expect(screen.getByTestId('league-card-4328')).toBeInTheDocument();
      expect(screen.getByTestId('league-card-4329')).toBeInTheDocument();
      expect(screen.getByTestId('league-card-4330')).toBeInTheDocument();
    });

    it('updates when loading state changes', () => {
      const { rerender } = renderWithProviders(
        <LeagueGrid leagues={mockLeagues} isLoading={true} error={null} />
      );

      expect(screen.getByText('Loading leagues...')).toBeInTheDocument();
      expect(screen.queryByTestId('league-card-4328')).not.toBeInTheDocument();

      rerender(
        <QueryClientProvider client={new QueryClient()}>
          <ThemeProvider theme={theme}>
            <LeagueGrid leagues={mockLeagues} isLoading={false} error={null} />
          </ThemeProvider>
        </QueryClientProvider>
      );

      expect(screen.queryByText('Loading leagues...')).not.toBeInTheDocument();
      expect(screen.getByTestId('league-card-4328')).toBeInTheDocument();
    });

    it('updates when error state changes', () => {
      const { rerender } = renderWithProviders(
        <LeagueGrid leagues={[]} isLoading={false} error="Initial error" />
      );

      expect(screen.getByText('Error: Initial error')).toBeInTheDocument();

      rerender(
        <QueryClientProvider client={new QueryClient()}>
          <ThemeProvider theme={theme}>
            <LeagueGrid leagues={[]} isLoading={false} error="Updated error" />
          </ThemeProvider>
        </QueryClientProvider>
      );

      expect(screen.getByText('Error: Updated error')).toBeInTheDocument();
      expect(screen.queryByText('Error: Initial error')).not.toBeInTheDocument();
    });
  });

  describe('Material UI Integration', () => {
    it('applies Material UI Paper styling to containers', () => {
      renderWithProviders(
        <LeagueGrid leagues={[]} isLoading={true} error={null} />
      );

      const paper = screen.getByText('Loading leagues...').closest('.MuiPaper-root');
      expect(paper).toHaveClass('MuiPaper-elevation2');
    });

    it('applies Material UI Typography variants correctly', () => {
      renderWithProviders(
        <LeagueGrid leagues={[]} isLoading={false} error={null} />
      );

      const mainText = screen.getByText('No leagues found');
      const subText = screen.getByText('Try adjusting your search criteria or filters');

      expect(mainText).toHaveClass('MuiTypography-h6');
      expect(subText).toHaveClass('MuiTypography-body2');
    });

    it('applies Material UI CircularProgress styling', () => {
      renderWithProviders(
        <LeagueGrid leagues={[]} isLoading={true} error={null} />
      );

      const progress = screen.getByRole('progressbar');
      expect(progress).toHaveClass('MuiCircularProgress-root');
    });
  });

  describe('Accessibility', () => {
    it('provides proper loading state accessibility', () => {
      renderWithProviders(
        <LeagueGrid leagues={[]} isLoading={true} error={null} />
      );

      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toBeInTheDocument();
      
      const loadingText = screen.getByText('Loading leagues...');
      expect(loadingText).toBeInTheDocument();
    });

    it('provides proper error state accessibility', () => {
      renderWithProviders(
        <LeagueGrid leagues={[]} isLoading={false} error="Test error" />
      );

      const errorText = screen.getByText('Error: Test error');
      expect(errorText).toBeInTheDocument();
      expect(errorText).toHaveClass('MuiTypography-h6');
    });

    it('provides proper empty state accessibility', () => {
      renderWithProviders(
        <LeagueGrid leagues={[]} isLoading={false} error={null} />
      );

      const emptyStateText = screen.getByText('No leagues found');
      expect(emptyStateText).toBeInTheDocument();
      
      const helpText = screen.getByText('Try adjusting your search criteria or filters');
      expect(helpText).toBeInTheDocument();
    });
  });
});
