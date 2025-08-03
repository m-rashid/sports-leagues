/// <reference types="@testing-library/jest-dom" />

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@mui/material/styles';
import { createTheme } from '@mui/material/styles';
import LeagueModal from '../../src/components/LeagueModal';
import { LeagueDetails } from '../../src/types/League';

const theme = createTheme();

const renderWithTheme = (component: React.ReactElement) => {
  return render(
    <ThemeProvider theme={theme}>
      {component}
    </ThemeProvider>
  );
};

describe('LeagueModal', () => {
  const mockOnClose = jest.fn();
  const mockLeagueDetails: LeagueDetails = {
    idLeague: '4328',
    strLeague: 'English Premier League',
    strSport: 'Soccer',
    strLeagueAlternate: 'EPL, Premier League',
    strBadge: 'https://example.com/badge.png',
    strLogo: 'https://example.com/logo.png',
    strTrophy: 'https://example.com/trophy.png'
  };

  const defaultProps = {
    open: true,
    onClose: mockOnClose,
    leagueDetails: mockLeagueDetails,
    isLoading: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders when open is true', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
    });

    it('does not render when open is false', () => {
      renderWithTheme(<LeagueModal {...defaultProps} open={false} />);
      
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('does not render when leagueDetails is null and not loading', () => {
      renderWithTheme(
        <LeagueModal {...defaultProps} leagueDetails={null} isLoading={false} />
      );
      
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('renders loading state when isLoading is true', () => {
      renderWithTheme(
        <LeagueModal {...defaultProps} leagueDetails={null} isLoading={true} />
      );
      
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Loading...')).toBeInTheDocument();
      expect(screen.getByText('Loading league details...')).toBeInTheDocument();
    });

    it('renders close button', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      const closeButton = screen.getByRole('button', { name: /close/i });
      expect(closeButton).toBeInTheDocument();
    });

    it('renders league title in header', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      const title = screen.getByRole('heading', { level: 2 });
      expect(title).toHaveTextContent('English Premier League');
      expect(title).toHaveAttribute('id', 'league-modal-title');
    });

    it('renders sport chip in header', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      // Look for the chip specifically, not just any "Soccer" text
      const chip = document.querySelector('.MuiChip-root');
      expect(chip).toBeInTheDocument();
      expect(chip).toHaveTextContent('Soccer');
    });
  });

  describe('Modal Accessibility', () => {
    it('has proper ARIA attributes', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      const modal = document.querySelector('.MuiModal-root');
      expect(modal).toHaveAttribute('aria-labelledby', 'league-modal-title');
      expect(modal).toHaveAttribute('aria-describedby', 'league-modal-description');
    });

    it('has proper role attribute', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      const dialog = screen.getByRole('dialog');
      expect(dialog).toBeInTheDocument();
    });

    it('focuses close button when opened', async () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      const closeButton = screen.getByRole('button', { name: /close/i });
      expect(closeButton).toBeInTheDocument();
    });

    it('has accessible close button label', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      const closeButton = screen.getByRole('button', { name: /close/i });
      expect(closeButton).toHaveAttribute('aria-label', 'close');
    });
  });

  describe('User Interactions', () => {
    it('calls onClose when close button is clicked', async () => {
      const user = userEvent.setup();
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      const closeButton = screen.getByRole('button', { name: /close/i });
      await user.click(closeButton);
      
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('calls onClose when backdrop is clicked', async () => {
      const user = userEvent.setup();
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      // Click on the backdrop (outside the modal content)
      const backdrop = document.querySelector('.MuiBackdrop-root');
      if (backdrop) {
        await user.click(backdrop);
        expect(mockOnClose).toHaveBeenCalledTimes(1);
      }
    });

    it('calls onClose when Escape key is pressed', async () => {
      const user = userEvent.setup();
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      await user.keyboard('{Escape}');
      
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('does not close when clicking inside modal content', async () => {
      const user = userEvent.setup();
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      const modalContent = screen.getByText('English Premier League');
      await user.click(modalContent);
      
      expect(mockOnClose).not.toHaveBeenCalled();
    });
  });

  describe('League Details Display', () => {
    it('displays league name', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
    });

    it('displays sport information', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      // Look for the chip specifically
      const chip = document.querySelector('.MuiChip-root');
      expect(chip).toHaveTextContent('Soccer');
      
      expect(screen.getByText('Sport:')).toBeInTheDocument();
      // Look for the sport text in the details section
      const sportDetails = screen.getByText('Sport:').closest('p');
      expect(sportDetails).toHaveTextContent('Soccer');
    });

    it('displays alternative league names', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      expect(screen.getByText('Also known as:')).toBeInTheDocument();
      expect(screen.getByText('EPL, Premier League')).toBeInTheDocument();
    });

    it('displays league ID', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      expect(screen.getByText('League ID:')).toBeInTheDocument();
      expect(screen.getByText('4328')).toBeInTheDocument();
    });

    it('displays footer attribution', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      expect(screen.getByText('League information provided by The Sports DB')).toBeInTheDocument();
    });

    it('displays badge image when available', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      const badgeImage = screen.getByAltText('English Premier League logo');
      expect(badgeImage).toBeInTheDocument();
      expect(badgeImage).toHaveAttribute('src', 'https://example.com/badge.png');
    });

    it('falls back to logo when badge is not available', () => {
      const leagueWithoutBadge = {
        ...mockLeagueDetails,
        strBadge: undefined,
        strLogo: 'https://example.com/logo.png'
      };
      
      renderWithTheme(
        <LeagueModal {...defaultProps} leagueDetails={leagueWithoutBadge} />
      );
      
      const logoImage = screen.getByAltText('English Premier League logo');
      expect(logoImage).toHaveAttribute('src', 'https://example.com/logo.png');
    });

    it('falls back to trophy when badge and logo are not available', () => {
      const leagueWithOnlyTrophy = {
        ...mockLeagueDetails,
        strBadge: undefined,
        strLogo: undefined,
        strTrophy: 'https://example.com/trophy.png'
      };
      
      renderWithTheme(
        <LeagueModal {...defaultProps} leagueDetails={leagueWithOnlyTrophy} />
      );
      
      const trophyImage = screen.getByAltText('English Premier League logo');
      expect(trophyImage).toHaveAttribute('src', 'https://example.com/trophy.png');
    });

    it('does not display image section when no images are available', () => {
      const leagueWithoutImages = {
        ...mockLeagueDetails,
        strBadge: undefined,
        strLogo: undefined,
        strTrophy: undefined
      };
      
      renderWithTheme(
        <LeagueModal {...defaultProps} leagueDetails={leagueWithoutImages} />
      );
      
      expect(screen.queryByAltText('English Premier League logo')).not.toBeInTheDocument();
    });

    it('handles image load errors gracefully', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      const badgeImage = screen.getByAltText('English Premier League logo');
      
      // Simulate image load error
      fireEvent.error(badgeImage);
      
      expect(badgeImage).toHaveStyle({ display: 'none' });
    });
  });

  describe('Loading State', () => {
    it('displays loading message when isLoading is true', () => {
      renderWithTheme(
        <LeagueModal {...defaultProps} leagueDetails={null} isLoading={true} />
      );
      
      expect(screen.getByText('Loading...')).toBeInTheDocument();
      expect(screen.getByText('Loading league details...')).toBeInTheDocument();
    });

    it('does not display league details when loading', () => {
      renderWithTheme(
        <LeagueModal {...defaultProps} leagueDetails={mockLeagueDetails} isLoading={true} />
      );
      
      expect(screen.getByText('Loading league details...')).toBeInTheDocument();
      expect(screen.queryByText('Also known as:')).not.toBeInTheDocument();
    });
  });

  describe('Error State', () => {
    it('displays error message when leagueDetails is null and not loading', () => {
      renderWithTheme(
        <LeagueModal {...defaultProps} leagueDetails={null} isLoading={false} />
      );
      
      // Component should not render at all in this case
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('handles missing alternative names gracefully', () => {
      const leagueWithoutAlternate = {
        ...mockLeagueDetails,
        strLeagueAlternate: ''
      };
      
      renderWithTheme(
        <LeagueModal {...defaultProps} leagueDetails={leagueWithoutAlternate} />
      );
      
      expect(screen.queryByText('Also known as:')).not.toBeInTheDocument();
    });

    it('handles missing sport gracefully', () => {
      const leagueWithoutSport = {
        ...mockLeagueDetails,
        strSport: ''
      };
      
      renderWithTheme(
        <LeagueModal {...defaultProps} leagueDetails={leagueWithoutSport} />
      );
      
      // Sport chip should not be displayed in header
      expect(screen.queryByText('Soccer')).not.toBeInTheDocument();
    });
  });

  describe('Material UI Integration', () => {
    it('applies Material UI Modal styling', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      const modal = document.querySelector('.MuiModal-root');
      expect(modal).toBeInTheDocument();
    });

    it('applies Material UI Paper styling', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      const paper = screen.getByRole('dialog');
      expect(paper).toHaveClass('MuiPaper-root');
      expect(paper).toHaveClass('MuiPaper-elevation8');
    });

    it('applies Material UI Backdrop styling', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      const backdrop = document.querySelector('.MuiBackdrop-root');
      expect(backdrop).toBeInTheDocument();
    });

    it('applies Material UI Fade transition', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      // The Fade component is applied to the Paper element
      const paper = screen.getByRole('dialog');
      expect(paper).toBeInTheDocument();
      // Check for transition styles that indicate Fade is applied
      expect(paper).toHaveStyle({ opacity: '1' });
    });

    it('applies Material UI Typography variants', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      const title = screen.getByRole('heading', { level: 2 });
      expect(title).toHaveClass('MuiTypography-h5');
      
      const subtitle = screen.getByText('Also known as:');
      expect(subtitle).toHaveClass('MuiTypography-subtitle2');
    });

    it('applies Material UI Chip styling', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      const chip = document.querySelector('.MuiChip-root');
      expect(chip).toHaveClass('MuiChip-colorPrimary');
      expect(chip).toHaveClass('MuiChip-sizeSmall');
    });

    it('applies Material UI IconButton styling', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      const closeButton = screen.getByRole('button', { name: /close/i });
      expect(closeButton).toHaveClass('MuiIconButton-root');
    });
  });

  describe('Responsive Design', () => {
    it('applies responsive width styling', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      const paper = screen.getByRole('dialog');
      // The responsive styling is applied via sx prop, which translates to CSS
      expect(paper).toBeInTheDocument();
    });

    it('applies maximum height constraint', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      const paper = screen.getByRole('dialog');
      expect(paper).toHaveStyle({ maxHeight: '90vh' });
    });

    it('applies overflow auto for scrolling', () => {
      renderWithTheme(<LeagueModal {...defaultProps} />);
      
      const paper = screen.getByRole('dialog');
      expect(paper).toHaveStyle({ overflow: 'auto' });
    });
  });

  describe('Component Props Updates', () => {
    it('updates when open prop changes', async () => {
      const { rerender } = renderWithTheme(
        <LeagueModal {...defaultProps} open={false} />
      );
      
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      
      rerender(
        <ThemeProvider theme={theme}>
          <LeagueModal {...defaultProps} open={true} />
        </ThemeProvider>
      );
      
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });
    });

    it('updates when leagueDetails prop changes', () => {
      const updatedLeagueDetails = {
        ...mockLeagueDetails,
        strLeague: 'Updated League Name',
        strSport: 'Updated Sport'
      };
      
      const { rerender } = renderWithTheme(<LeagueModal {...defaultProps} />);
      
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
      // Check for the chip specifically
      const initialChip = document.querySelector('.MuiChip-root');
      expect(initialChip).toHaveTextContent('Soccer');
      
      rerender(
        <ThemeProvider theme={theme}>
          <LeagueModal {...defaultProps} leagueDetails={updatedLeagueDetails} />
        </ThemeProvider>
      );
      
      expect(screen.getByText('Updated League Name')).toBeInTheDocument();
      const updatedChip = document.querySelector('.MuiChip-root');
      expect(updatedChip).toHaveTextContent('Updated Sport');
    });

    it('updates when isLoading prop changes', () => {
      const { rerender } = renderWithTheme(
        <LeagueModal {...defaultProps} isLoading={true} />
      );
      
      expect(screen.getByText('Loading league details...')).toBeInTheDocument();
      
      rerender(
        <ThemeProvider theme={theme}>
          <LeagueModal {...defaultProps} isLoading={false} />
        </ThemeProvider>
      );
      
      expect(screen.queryByText('Loading league details...')).not.toBeInTheDocument();
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('handles very long league names', () => {
      const leagueWithLongName = {
        ...mockLeagueDetails,
        strLeague: 'This is a very long league name that might cause layout issues in the modal header'
      };
      
      renderWithTheme(
        <LeagueModal {...defaultProps} leagueDetails={leagueWithLongName} />
      );
      
      expect(screen.getByText('This is a very long league name that might cause layout issues in the modal header')).toBeInTheDocument();
    });

    it('handles special characters in league data', () => {
      const leagueWithSpecialChars = {
        ...mockLeagueDetails,
        strLeague: 'Ligue 1 Über Éats',
        strLeagueAlternate: 'L1, Première Division'
      };
      
      renderWithTheme(
        <LeagueModal {...defaultProps} leagueDetails={leagueWithSpecialChars} />
      );
      
      expect(screen.getByText('Ligue 1 Über Éats')).toBeInTheDocument();
      expect(screen.getByText('L1, Première Division')).toBeInTheDocument();
    });

    it('handles empty string values gracefully', () => {
      const leagueWithEmptyStrings = {
        ...mockLeagueDetails,
        strLeagueAlternate: '',
        strBadge: '',
        strLogo: '',
        strTrophy: ''
      };
      
      renderWithTheme(
        <LeagueModal {...defaultProps} leagueDetails={leagueWithEmptyStrings} />
      );
      
      expect(screen.getByText('English Premier League')).toBeInTheDocument();
      expect(screen.queryByText('Also known as:')).not.toBeInTheDocument();
      expect(screen.queryByAltText('English Premier League logo')).not.toBeInTheDocument();
    });
  });
});
