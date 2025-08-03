import React from 'react';
import {
  Card,
  CardContent,
  CardActionArea,
  Typography,
  Box,
  Chip,
  CircularProgress,
  Alert,
  Fade,
  Zoom
} from '@mui/material';
import { SportsBaseball as SportsIcon } from '@mui/icons-material';
import { League } from '../types/League';
import { useLeagueBadge } from '../hooks/useLeagueBadge';

interface LeagueCardProps {
  league: League;
}

const LeagueCard: React.FC<LeagueCardProps> = ({ league }) => {
  const { badgeUrl, isLoading, error, loadBadge } = useLeagueBadge(league.idLeague);

  const handleCardClick = () => {
    loadBadge();
  };

  const handleImageError = () => {
    console.warn(`Failed to load badge for ${league.strLeague}`);
  };

  return (
    <Card
      elevation={2}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          elevation: 8,
          transform: 'translateY(-4px)',
        },
      }}
    >
      <CardActionArea onClick={handleCardClick} sx={{ flexGrow: 1 }}>
        <CardContent sx={{ textAlign: 'center', p: 3 }}>
          <Typography
            variant="h6"
            component="h3"
            gutterBottom
            sx={{
              fontWeight: 600,
              color: 'text.primary',
              lineHeight: 1.3,
              minHeight: '3rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {league.strLeague}
          </Typography>

          <Box sx={{ mb: 2 }}>
            <Chip
              icon={<SportsIcon />}
              label={league.strSport}
              color="primary"
              variant="filled"
              size="small"
              sx={{
                fontWeight: 500,
                letterSpacing: '0.5px',
              }}
            />
          </Box>

          {league.strLeagueAlternate && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                fontStyle: 'italic',
                mb: 2,
                lineHeight: 1.4,
              }}
            >
              {league.strLeagueAlternate}
            </Typography>
          )}

          {isLoading && (
            <Fade in={isLoading}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mt: 2 }}>
                <CircularProgress size={20} />
                <Typography variant="body2" color="text.secondary">
                  Loading badge...
                </Typography>
              </Box>
            </Fade>
          )}

=          {error && !isLoading && (
            <Fade in={!!error}>
              <Box sx={{ mt: 2 }}>
                <Alert severity="warning" variant="outlined" sx={{ fontSize: '0.75rem' }}>
                  {error}
                </Alert>
              </Box>
            </Fade>
          )}

=          {badgeUrl && !isLoading && (
            <Zoom in={!!badgeUrl}>
              <Box
                sx={{
                  mt: 2,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  minHeight: 80,
                }}
              >
                <Box
                  component="img"
                  src={badgeUrl}
                  alt={`${league.strLeague} badge`}
                  onError={handleImageError}
                  sx={{
                    maxWidth: 80,
                    maxHeight: 80,
                    width: 'auto',
                    height: 'auto',
                    objectFit: 'contain',
                    borderRadius: 1,
                    transition: 'transform 0.2s ease',
                    '&:hover': {
                      transform: 'scale(1.05)',
                    },
                  }}
                />
              </Box>
            </Zoom>
          )}

=          {!badgeUrl && !isLoading && !error && (
            <Box
              sx={{
                mt: 2,
                p: 2,
                backgroundColor: 'grey.50',
                border: '2px dashed',
                borderColor: 'grey.300',
                borderRadius: 2,
                transition: 'all 0.2s ease',
                '&:hover': {
                  backgroundColor: 'grey.100',
                  borderColor: 'primary.main',
                  color: 'primary.main',
                },
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Load badge
              </Typography>
            </Box>
          )}
        </CardContent>
      </CardActionArea>
    </Card>
  );
};

export default LeagueCard;
