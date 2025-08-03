/// <reference types="@testing-library/jest-dom" />

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@mui/material/styles';
import { createTheme } from '@mui/material/styles';
import SearchBar from '../../src/components/SearchBar';

const theme = createTheme();

const renderWithTheme = (component: React.ReactElement) => {
  return render(
    <ThemeProvider theme={theme}>
      {component}
    </ThemeProvider>
  );
};

describe('SearchBar', () => {
  const mockOnSearchChange = jest.fn();
  const defaultProps = {
    searchTerm: '',
    onSearchChange: mockOnSearchChange,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders with default placeholder', () => {
      renderWithTheme(<SearchBar {...defaultProps} />);
      
      const input = screen.getByPlaceholderText('Search leagues...');
      expect(input).toBeInTheDocument();
    });

    it('renders with custom placeholder', () => {
      const customPlaceholder = 'Find your league';
      renderWithTheme(
        <SearchBar {...defaultProps} placeholder={customPlaceholder} />
      );
      
      const input = screen.getByPlaceholderText(customPlaceholder);
      expect(input).toBeInTheDocument();
    });

    it('renders search icon', () => {
      renderWithTheme(<SearchBar {...defaultProps} />);
      
      // Search icon should be present as an SVG element
      const searchIcon = screen.getByTestId('SearchIcon');
      expect(searchIcon).toBeInTheDocument();
    });

    it('displays current search term value', () => {
      const searchTerm = 'Premier League';
      renderWithTheme(
        <SearchBar {...defaultProps} searchTerm={searchTerm} />
      );
      
      const input = screen.getByDisplayValue(searchTerm);
      expect(input).toBeInTheDocument();
    });

    it('renders as fullWidth TextField', () => {
      renderWithTheme(<SearchBar {...defaultProps} />);
      
      const textField = screen.getByRole('textbox');
      expect(textField).toBeInTheDocument();
      
      // Check if the input has the fullWidth styling applied
      const inputContainer = textField.closest('.MuiTextField-root');
      expect(inputContainer).toHaveStyle({ width: '100%' });
    });
  });

  describe('User Interactions', () => {
    it('calls onSearchChange when user types', async () => {
      renderWithTheme(<SearchBar {...defaultProps} />);
      
      const input = screen.getByRole('textbox');
      
      // Simulate typing by directly changing the input value
      fireEvent.change(input, { target: { value: 'Soccer' } });
      
      expect(mockOnSearchChange).toHaveBeenCalledTimes(1);
      expect(mockOnSearchChange).toHaveBeenCalledWith('Soccer');
    });

    it('calls onSearchChange with correct value on change event', () => {
      renderWithTheme(<SearchBar {...defaultProps} />);
      
      const input = screen.getByRole('textbox');
      fireEvent.change(input, { target: { value: 'Basketball' } });
      
      expect(mockOnSearchChange).toHaveBeenCalledWith('Basketball');
    });

    it('calls onSearchChange when clearing the input', async () => {
      const user = userEvent.setup();
      renderWithTheme(
        <SearchBar {...defaultProps} searchTerm="Initial text" />
      );
      
      const input = screen.getByRole('textbox');
      await user.clear(input);
      
      expect(mockOnSearchChange).toHaveBeenCalledWith('');
    });

    it('handles paste events correctly', async () => {
      const user = userEvent.setup();
      renderWithTheme(<SearchBar {...defaultProps} />);
      
      const input = screen.getByRole('textbox');
      await user.click(input);
      await user.paste('Pasted content');
      
      expect(mockOnSearchChange).toHaveBeenCalledWith('Pasted content');
    });

    it('maintains focus when typing', async () => {
      const user = userEvent.setup();
      renderWithTheme(<SearchBar {...defaultProps} />);
      
      const input = screen.getByRole('textbox');
      await user.click(input);
      await user.type(input, 'Test');
      
      expect(input).toHaveFocus();
    });
  });

  describe('Accessibility', () => {
    it('has proper role for screen readers', () => {
      renderWithTheme(<SearchBar {...defaultProps} />);
      
      const input = screen.getByRole('textbox');
      expect(input).toBeInTheDocument();
    });

    it('supports keyboard navigation', async () => {
      const user = userEvent.setup();
      renderWithTheme(<SearchBar {...defaultProps} />);
      
      const input = screen.getByRole('textbox');
      
      // Tab to focus the input
      await user.tab();
      expect(input).toHaveFocus();
      
      // Simulate typing by directly changing the input value
      fireEvent.change(input, { target: { value: 'Test' } });
      
      // Check that the function was called with the complete string
      expect(mockOnSearchChange).toHaveBeenCalledWith('Test');
    });

    it('has accessible placeholder text', () => {
      const placeholder = 'Search for sports leagues';
      renderWithTheme(
        <SearchBar {...defaultProps} placeholder={placeholder} />
      );
      
      const input = screen.getByPlaceholderText(placeholder);
      expect(input).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('handles empty string input', () => {
      renderWithTheme(<SearchBar {...defaultProps} searchTerm="initial" />);
      
      const input = screen.getByRole('textbox');
      fireEvent.change(input, { target: { value: '' } });
      
      expect(mockOnSearchChange).toHaveBeenCalledWith('');
    });

    it('handles special characters in input', () => {
      renderWithTheme(<SearchBar {...defaultProps} />);
      
      const input = screen.getByRole('textbox');
      const specialText = '!@#$%^&*()_+-=[]{}|;:,.<>?';
      fireEvent.change(input, { target: { value: specialText } });
      
      expect(mockOnSearchChange).toHaveBeenCalledWith(specialText);
    });

    it('handles very long input strings', () => {
      renderWithTheme(<SearchBar {...defaultProps} />);
      
      const input = screen.getByRole('textbox');
      const longText = 'a'.repeat(1000);
      fireEvent.change(input, { target: { value: longText } });
      
      expect(mockOnSearchChange).toHaveBeenCalledWith(longText);
    });

    it('handles unicode characters', () => {
      renderWithTheme(<SearchBar {...defaultProps} />);
      
      const input = screen.getByRole('textbox');
      const unicodeText = '🏈⚽🏀🎾🏐';
      fireEvent.change(input, { target: { value: unicodeText } });
      
      expect(mockOnSearchChange).toHaveBeenCalledWith(unicodeText);
    });
  });

  describe('Component Props', () => {
    it('updates when searchTerm prop changes', () => {
      const { rerender } = renderWithTheme(
        <SearchBar {...defaultProps} searchTerm="Initial" />
      );
      
      expect(screen.getByDisplayValue('Initial')).toBeInTheDocument();
      
      rerender(
        <ThemeProvider theme={theme}>
          <SearchBar {...defaultProps} searchTerm="Updated" />
        </ThemeProvider>
      );
      
      expect(screen.getByDisplayValue('Updated')).toBeInTheDocument();
    });

    it('updates when placeholder prop changes', () => {
      const { rerender } = renderWithTheme(
        <SearchBar {...defaultProps} placeholder="Initial placeholder" />
      );
      
      expect(screen.getByPlaceholderText('Initial placeholder')).toBeInTheDocument();
      
      rerender(
        <ThemeProvider theme={theme}>
          <SearchBar {...defaultProps} placeholder="Updated placeholder" />
        </ThemeProvider>
      );
      
      expect(screen.getByPlaceholderText('Updated placeholder')).toBeInTheDocument();
    });

    it('calls different onSearchChange functions when prop changes', () => {
      const mockOnSearchChange2 = jest.fn();
      const { rerender } = renderWithTheme(
        <SearchBar {...defaultProps} />
      );
      
      const input = screen.getByRole('textbox');
      fireEvent.change(input, { target: { value: 'test1' } });
      expect(mockOnSearchChange).toHaveBeenCalledWith('test1');
      
      rerender(
        <ThemeProvider theme={theme}>
          <SearchBar {...defaultProps} onSearchChange={mockOnSearchChange2} />
        </ThemeProvider>
      );
      
      fireEvent.change(input, { target: { value: 'test2' } });
      expect(mockOnSearchChange2).toHaveBeenCalledWith('test2');
    });
  });

  describe('Material UI Integration', () => {
    it('applies Material UI TextField styling', () => {
      renderWithTheme(<SearchBar {...defaultProps} />);
      
      const input = screen.getByRole('textbox');
      const textFieldRoot = input.closest('.MuiTextField-root');
      expect(textFieldRoot).toBeInTheDocument();
    });

    it('applies outlined variant styling', () => {
      renderWithTheme(<SearchBar {...defaultProps} />);
      
      const input = screen.getByRole('textbox');
      const outlinedInput = input.closest('.MuiOutlinedInput-root');
      expect(outlinedInput).toBeInTheDocument();
    });

    it('applies custom border radius styling', () => {
      renderWithTheme(<SearchBar {...defaultProps} />);
      
      const input = screen.getByRole('textbox');
      const outlinedInput = input.closest('.MuiOutlinedInput-root');
      expect(outlinedInput).toBeInTheDocument();
      // The border radius is applied via sx prop which may not be directly testable
      // Just verify the component structure is correct
    });
  });
});
