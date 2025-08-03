import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  CardContent,
  CardActionArea,
  Typography,
  Box,
  Chip,
  CircularProgress,
  Skeleton,
  Fade
} from '@mui/material';
import { SportsBaseball as SportsIcon } from '@mui/icons-material';
import { League, LeagueDetails } from '../types/League';
import { apiService } from '../services/api';
import { useLazyImage } from '../hooks/useLazyImage';
import LeagueModal from './LeagueModal';

interface LeagueCardProps {
  league: League;
}

const LeagueCard: React.FC<LeagueCardProps> = ({ league }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [leagueDetails, setLeagueDetails] = useState<LeagueDetails | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);

  // Lazy loading for badge thumbnail
  const {
    imageRef,
    isInView,
    imageLoaded,
    imageError,
    setImageLoaded,
    setImageError,
  } = useLazyImage({ threshold: 0.1, rootMargin: '100px' });

  const loadThumbnail = useCallback(async () => {
    try {
      const response = await apiService.getLeagueDetails(league.idLeague);
      if (response.leagues && response.leagues.length > 0) {
        const details = response.leagues[0];
        const imageUrl = details.strBadge || details.strLogo || details.strTrophy;
        setThumbnailUrl(imageUrl || null);
        // Cache the details for modal use
        setLeagueDetails(details);
      }
    } catch (err) {
      console.warn(`Failed to load thumbnail for ${league.strLeague}:`, err);
      setImageError(true);
    }
  }, [league.idLeague, league.strLeague, setImageError]);

  // Load thumbnail when component comes into view
  useEffect(() => {
    if (isInView && !thumbnailUrl && !leagueDetails) {
      loadThumbnail();
    }
  }, [isInView, thumbnailUrl, leagueDetails, loadThumbnail]);

  const handleCardClick = async () => {
    setModalOpen(true);
    
    if (!leagueDetails && !isLoadingDetails) {
      setIsLoadingDetails(true);

      try {
        const response = await apiService.getLeagueDetails(league.idLeague);
        if (response.leagues && response.leagues.length > 0) {
          setLeagueDetails(response.leagues[0]);
        }
      } catch (err) {
        console.error('Error fetching league details:', err);
      } finally {
        setIsLoadingDetails(false);
      }
    }
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  const handleImageError = () => {
    setImageError(true);
    console.warn(`Failed to load badge image for ${league.strLeague}`);
  };

  return (
    <>
      <Card
        elevation={2}
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          transition: 'all 0.2s ease-in-out',
          cursor: 'pointer',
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

            <Box
              ref={imageRef}
              sx={{
                mt: 2,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: 80,
                position: 'relative',
              }}
            >
              {!isInView ? (
                // Placeholder before coming into view
                <Skeleton
                  variant="rectangular"
                  width={80}
                  height={80}
                  sx={{ borderRadius: 1 }}
                />
              ) : thumbnailUrl && !imageError ? (
                <>
                  {!imageLoaded && (
                    <Box
                      sx={{
                        position: 'absolute',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <CircularProgress size={20} />
                    </Box>
                  )}
                  <Fade in={imageLoaded} timeout={300}>
                    <Box
                      component="img"
                      src={thumbnailUrl}
                      alt={`${league.strLeague} badge`}
                      onLoad={handleImageLoad}
                      onError={handleImageError}
                      sx={{
                        maxWidth: 80,
                        maxHeight: 80,
                        width: 'auto',
                        height: 'auto',
                        objectFit: 'contain',
                        borderRadius: 1,
                        transition: 'transform 0.2s ease',
                        opacity: imageLoaded ? 1 : 0,
                        '&:hover': {
                          transform: 'scale(1.05)',
                        },
                      }}
                    />
                  </Fade>
                </>
              ) : (
                <Box
                  sx={{
                    width: 80,
                    height: 80,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'grey.100',
                    borderRadius: 1,
                    border: '2px dashed',
                    borderColor: 'grey.300',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      backgroundColor: 'grey.200',
                      borderColor: 'primary.main',
                    },
                  }}
                >
                  <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>
                    Click for
                    <br />
                    details
                  </Typography>
                </Box>
              )}
            </Box>
          </CardContent>
        </CardActionArea>
      </Card>

      <LeagueModal
        open={modalOpen}
        onClose={handleCloseModal}
        leagueDetails={leagueDetails}
        isLoading={isLoadingDetails}
      />
    </>
  );
};

export default LeagueCard;
