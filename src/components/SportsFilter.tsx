import React from 'react';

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
  return (
    <div className="sport-filter">
      <select
        value={selectedSport}
        onChange={(e) => onSportChange(e.target.value)}
        className="sport-select"
      >
        <option value="">All Sports</option>
        {sports.map((sport) => (
          <option key={sport} value={sport}>
            {sport}
          </option>
        ))}
      </select>
    </div>
  );
};

export default SportFilter;
