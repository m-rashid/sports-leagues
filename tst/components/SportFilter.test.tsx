/// <reference types="@testing-library/jest-dom" />

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@mui/material/styles';
import { createTheme } from '@mui/material/styles';
import SportsFilter from '../../src/components/SportsFilter';

// Create a basic theme for testing
const theme = createTheme();

// Helper function to render component with theme
const renderWithTheme = (component: React.ReactElement) => {
  return render(
    <ThemeProvider theme={theme}>
      {component}
    </ThemeProvider>
  );
};

describe('SportsFilter', () => {
  const mockOnSportChange = jest.fn();
  const mockSports = ['Soccer', 'Basketball', 'Baseball', 'Tennis', 'Hockey'];
  const defaultProps = {
    selectedSport: '',
    onSportChange: mockOnSportChange,
    sports: mockSports,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders with correct label', () => {
      renderWithTheme(<SportsFilter {...defaultProps} />);
      
      expect(screen.getByLabelText('Filter by Sport')).toBeInTheDocument();
    });

    it('renders as a select dropdown', () => {
      renderWithTheme(<SportsFilter {...defaultProps} />);
      
      const select = screen.getByRole('combobox');
      expect(select).toBeInTheDocument();
    });

    it('displays "All Sports" as default option when no sport is selected', async () => {
      const user = userEvent.setup();
      renderWithTheme(<SportsFilter {...defaultProps} />);
      
      const select = screen.getByRole('combobox');
      await user.click(select);
      
      expect(screen.getByText('All Sports')).toBeInTheDocument();
    });

    it('renders all provided sports as options', async () => {
      const user = userEvent.setup();
      renderWithTheme(<SportsFilter {...defaultProps} />);
      
      const select = screen.getByRole('combobox');
      await user.click(select);
      
      // Check that all sports are rendered as options
      mockSports.forEach(sport => {
        expect(screen.getByText(sport)).toBeInTheDocument();
      });
    });

    it('displays selected sport value', () => {
      renderWithTheme(
        <SportsFilter {...defaultProps} selectedSport="Soccer" />
      );
      
      expect(screen.getByDisplayValue('Soccer')).toBeInTheDocument();
    });

    it('renders with fullWidth FormControl', () => {
      renderWithTheme(<SportsFilter {...defaultProps} />);
      
      const formControl = screen.getByRole('combobox').closest('.MuiFormControl-root');
      expect(formControl).toHaveStyle({ width: '100%' });
    });
  });

  describe('User Interactions', () => {
    it('calls onSportChange when a sport is selected', async () => {
      const user = userEvent.setup();
      renderWithTheme(<SportsFilter {...defaultProps} />);
      
      const select = screen.getByRole('combobox');
      await user.click(select);
      
      const soccerOption = screen.getByText('Soccer');
      await user.click(soccerOption);
      
      expect(mockOnSportChange).toHaveBeenCalledWith('Soccer');
    });

    it('calls onSportChange with empty string when "All Sports" is selected', async () => {
      const user = userEvent.setup();
      renderWithTheme(
        <SportsFilter {...defaultProps} selectedSport="Soccer" />
      );
      
      const select = screen.getByRole('combobox');
      await user.click(select);
      
      const allSportsOption = screen.getByText('All Sports');
      await user.click(allSportsOption);
      
      expect(mockOnSportChange).toHaveBeenCalledWith('');
    });

    it('opens dropdown when clicked', async () => {
      const user = userEvent.setup();
      renderWithTheme(<SportsFilter {...defaultProps} />);
      
      const select = screen.getByRole('combobox');
      await user.click(select);
      
      // Check that dropdown is open by looking for options
      expect(screen.getByText('All Sports')).toBeInTheDocument();
      mockSports.forEach(sport => {
        expect(screen.getByText(sport)).toBeInTheDocument();
      });
    });

    it('closes dropdown when an option is selected', async () => {
      const user = userEvent.setup();
      renderWithTheme(<SportsFilter {...defaultProps} />);
      
      const select = screen.getByRole('combobox');
      await user.click(select);
      
      const soccerOption = screen.getByText('Soccer');
      await user.click(soccerOption);
      
      // Wait for dropdown to close
      await waitFor(() => {
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      });
    });

    it('handles keyboard navigation', async () => {
      const user = userEvent.setup();
      renderWithTheme(<SportsFilter {...defaultProps} />);
      
      const select = screen.getByRole('combobox');
      
      // Focus the select with Tab
      await user.tab();
      expect(select).toHaveFocus();
      
      // Open with Enter
      await user.keyboard('{Enter}');
      expect(screen.getByText('All Sports')).toBeInTheDocument();
      
      // Navigate with arrow keys
      await user.keyboard('{ArrowDown}');
      await user.keyboard('{Enter}');
      
      expect(mockOnSportChange).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA labels', () => {
      renderWithTheme(<SportsFilter {...defaultProps} />);
      
      const select = screen.getByRole('combobox');
      expect(select).toHaveAttribute('aria-labelledby');
    });

    it('supports screen reader navigation', async () => {
      const user = userEvent.setup();
      renderWithTheme(<SportsFilter {...defaultProps} />);
      
      const select = screen.getByRole('combobox');
      await user.click(select);
      
      // Check that options have proper roles
      const options = screen.getAllByRole('option');
      expect(options).toHaveLength(mockSports.length + 1); // +1 for "All Sports"
    });

    it('maintains focus management', async () => {
      const user = userEvent.setup();
      renderWithTheme(<SportsFilter {...defaultProps} />);
      
      const select = screen.getByRole('combobox');
      await user.click(select);
      
      const soccerOption = screen.getByText('Soccer');
      await user.click(soccerOption);
      
      // Focus should return to select after selection
      expect(select).toHaveFocus();
    });
  });

  describe('Edge Cases', () => {
    it('handles empty sports array', async () => {
      const user = userEvent.setup();
      renderWithTheme(
        <SportsFilter {...defaultProps} sports={[]} />
      );
      
      const select = screen.getByRole('combobox');
      await user.click(select);
      
      // Should only show "All Sports" option
      expect(screen.getByText('All Sports')).toBeInTheDocument();
      expect(screen.getAllByRole('option')).toHaveLength(1);
    });

    it('handles sports with special characters', async () => {
      const user = userEvent.setup();
      const specialSports = ['Fußball', 'Basket-ball', 'Ice Hockey'];
      renderWithTheme(
        <SportsFilter {...defaultProps} sports={specialSports} />
      );
      
      const select = screen.getByRole('combobox');
      await user.click(select);
      
      specialSports.forEach(sport => {
        expect(screen.getByText(sport)).toBeInTheDocument();
      });
    });

    it('handles very long sport names', async () => {
      const user = userEvent.setup();
      const longSportName = 'Very Long Sport Name That Might Cause Layout Issues';
      const sportsWithLongName = [...mockSports, longSportName];
      renderWithTheme(
        <SportsFilter {...defaultProps} sports={sportsWithLongName} />
      );
      
      const select = screen.getByRole('combobox');
      await user.click(select);
      
      expect(screen.getByText(longSportName)).toBeInTheDocument();
    });

    it('handles duplicate sport names', async () => {
      const user = userEvent.setup();
      const sportsWithDuplicates = ['Soccer', 'Basketball', 'Soccer', 'Tennis'];
      renderWithTheme(
        <SportsFilter {...defaultProps} sports={sportsWithDuplicates} />
      );
      
      const select = screen.getByRole('combobox');
      await user.click(select);
      
      // Should render all items (including duplicates)
      const soccerOptions = screen.getAllByText('Soccer');
      expect(soccerOptions).toHaveLength(2);
    });
  });

  describe('Component Props', () => {
    it('updates when selectedSport prop changes', () => {
      const { rerender } = renderWithTheme(
        <SportsFilter {...defaultProps} selectedSport="Soccer" />
      );
      
      expect(screen.getByDisplayValue('Soccer')).toBeInTheDocument();
      
      rerender(
        <ThemeProvider theme={theme}>
          <SportsFilter {...defaultProps} selectedSport="Basketball" />
        </ThemeProvider>
      );
      
      expect(screen.getByDisplayValue('Basketball')).toBeInTheDocument();
    });

    it('updates when sports array changes', async () => {
      const user = userEvent.setup();
      const initialSports = ['Soccer', 'Basketball'];
      const { rerender } = renderWithTheme(
        <SportsFilter {...defaultProps} sports={initialSports} />
      );
      
      const select = screen.getByRole('combobox');
      await user.click(select);
      
      expect(screen.getByText('Soccer')).toBeInTheDocument();
      expect(screen.getByText('Basketball')).toBeInTheDocument();
      expect(screen.queryByText('Tennis')).not.toBeInTheDocument();
      
      // Close dropdown
      await user.keyboard('{Escape}');
      
      const updatedSports = ['Tennis', 'Hockey'];
      rerender(
        <ThemeProvider theme={theme}>
          <SportsFilter {...defaultProps} sports={updatedSports} />
        </ThemeProvider>
      );
      
      await user.click(select);
      
      expect(screen.getByText('Tennis')).toBeInTheDocument();
      expect(screen.getByText('Hockey')).toBeInTheDocument();
      expect(screen.queryByText('Soccer')).not.toBeInTheDocument();
    });

    it('calls different onSportChange functions when prop changes', async () => {
      const user = userEvent.setup();
      const mockOnSportChange2 = jest.fn();
      const { rerender } = renderWithTheme(
        <SportsFilter {...defaultProps} />
      );
      
      const select = screen.getByRole('combobox');
      await user.click(select);
      await user.click(screen.getByText('Soccer'));
      
      expect(mockOnSportChange).toHaveBeenCalledWith('Soccer');
      
      rerender(
        <ThemeProvider theme={theme}>
          <SportsFilter {...defaultProps} onSportChange={mockOnSportChange2} />
        </ThemeProvider>
      );
      
      await user.click(select);
      await user.click(screen.getByText('Basketball'));
      
      expect(mockOnSportChange2).toHaveBeenCalledWith('Basketball');
    });
  });

  describe('Material UI Integration', () => {
    it('applies Material UI FormControl styling', () => {
      renderWithTheme(<SportsFilter {...defaultProps} />);
      
      const formControl = screen.getByRole('combobox').closest('.MuiFormControl-root');
      expect(formControl).toBeInTheDocument();
    });

    it('applies outlined variant styling', () => {
      renderWithTheme(<SportsFilter {...defaultProps} />);
      
      const select = screen.getByRole('combobox');
      const outlinedInput = select.closest('.MuiOutlinedInput-root');
      expect(outlinedInput).toBeInTheDocument();
    });

    it('applies custom border radius styling', () => {
      renderWithTheme(<SportsFilter {...defaultProps} />);
      
      const select = screen.getByRole('combobox');
      const outlinedInput = select.closest('.MuiOutlinedInput-root');
      expect(outlinedInput).toHaveStyle({ borderRadius: '8px' });
    });

    it('renders InputLabel correctly', () => {
      renderWithTheme(<SportsFilter {...defaultProps} />);
      
      const label = document.querySelector('#sport-filter-label');
      expect(label).toBeInTheDocument();
      expect(label).toHaveClass('MuiInputLabel-root');
    });
  });

  describe('Event Handling', () => {
    it('handles SelectChangeEvent correctly', async () => {
      const user = userEvent.setup();
      renderWithTheme(<SportsFilter {...defaultProps} />);
      
      const select = screen.getByRole('combobox');
      
      // Simulate the Material UI Select change event
      fireEvent.mouseDown(select);
      const soccerOption = screen.getByText('Soccer');
      fireEvent.click(soccerOption);
      
      expect(mockOnSportChange).toHaveBeenCalledWith('Soccer');
    });

    it('handles click events properly', async () => {
      const user = userEvent.setup();
      const mockParentClick = jest.fn();
      
      render(
        <ThemeProvider theme={theme}>
          <div onClick={mockParentClick}>
            <SportsFilter {...defaultProps} />
          </div>
        </ThemeProvider>
      );
      
      const select = screen.getByRole('combobox');
      await user.click(select);
      
      // The select should open without triggering parent click
      expect(screen.getByText('All Sports')).toBeInTheDocument();
    });
  });
});
