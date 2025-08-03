import React from 'react';
import { FormControl, InputLabel, Select, MenuItem, SelectChangeEvent } from '@mui/material';

interface SportFilterProps {
  selectedSport: string;
  onSportChange: (sport: string) => void;
  sports: string[];
}

const SportFilter: React.FC<SportFilterProps> = ({ 
  selectedSport, 
  onSportChange, 
  sports 
}) => {
  const handleChange = (event: SelectChangeEvent) => {
    onSportChange(event.target.value);
  };

  return (
    <FormControl fullWidth variant="outlined">
      <InputLabel id="sport-filter-label">Filter by Sport</InputLabel>
      <Select
        labelId="sport-filter-label"
        value={selectedSport}
        onChange={handleChange}
        label="Filter by Sport"
        sx={{
          borderRadius: 2,
        }}
      >
        <MenuItem key="all-sports" value="">
          <em>All Sports</em>
        </MenuItem>
        {sports.map((sport) => (
          <MenuItem key={`sport-${sport}`} value={sport}>
            {sport}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

export default SportFilter;
