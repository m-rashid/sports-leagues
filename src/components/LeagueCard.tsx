import React, { useState, useCallback } from 'react';
import {
  Card,
  CardContent,
  CardActionArea,
  Typography,
  Box,
  Chip,
  CircularProgress,
  Skeleton,
  Fade,
  Tooltip
} from '@mui/material';
import { SportsBaseball as SportsIcon, Warning as WarningIcon } from '@mui/icons-material';
import { League } from '../types/League';
import { useLeagueDetails, useLeagueDetailsForThumbnail } from '../hooks/useLeagueDetails';
import { useLazyImage } from '../hooks/useLazyImage';
import LeagueModal from './LeagueModal';

interface LeagueCardProps {
  league: League;
}

const FALLBACK_IMAGE = '/generic-league.svg';

const LeagueCard: React.FC<LeagueCardProps> = ({ league }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [thumbnailError, setThumbnailError] = useState(false);
  const [isUsingFallback, setIsUsingFallback] = useState(false);

  // Lazy loading for badge thumbnail
  const {
    imageRef,
    isInView,
    imageLoaded,
    setImageLoaded,
    setImageError,
  } = useLazyImage({ threshold: 0.1, rootMargin: '100px' });

  // Use React Query to fetch league details for thumbnail and modal
  const {
    data: thumbnailData,
    isLoading: isThumbnailLoading,
    error: thumbnailFetchError
  } = useLeagueDetailsForThumbnail(league.idLeague, isInView);

  const {
    data: modalLeagueDetails,
    isLoading: isModalLoading
  } = useLeagueDetails(league.idLeague, modalOpen);

  const loadThumbnail = useCallback(async () => {
    if (!thumbnailData) return;

    const { thumbnailUrl: imageUrl } = thumbnailData;

    if (imageUrl) {
      const img = new Image();
      img.onload = () => {
        setThumbnailUrl(imageUrl);
        setIsUsingFallback(false);
        setThumbnailError(false);
      };
      img.onerror = () => {
        console.warn(`Image failed to load for ${league.strLeague}, using fallback`);
        setThumbnailUrl(FALLBACK_IMAGE);
        setIsUsingFallback(true);
        setThumbnailError(true);
      };
      img.src = `${imageUrl}/small`;
    } else {
      // No image URL available, use fallback
      setThumbnailUrl(FALLBACK_IMAGE);
      setIsUsingFallback(true);
      setThumbnailError(false);
    }
  }, [thumbnailData, league.strLeague]);

  // Load thumbnail when data is available
  React.useEffect(() => {
    if (thumbnailData && !thumbnailUrl) {
      loadThumbnail();
    }
  }, [thumbnailData, thumbnailUrl, loadThumbnail]);

  React.useEffect(() => {
    if (thumbnailFetchError && isInView && !thumbnailUrl) {
      console.warn(`Failed to load thumbnail for ${league.strLeague}:`, thumbnailFetchError);
      setThumbnailUrl(FALLBACK_IMAGE);
      setIsUsingFallback(true);
      setThumbnailError(true);
      setImageError(true);
    }
  }, [thumbnailFetchError, isInView, thumbnailUrl, league.strLeague, setImageError]);

  const handleCardClick = () => {
    setModalOpen(true);
    // React Query will automatically fetch the data when modalOpen becomes true
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  const handleImageError = () => {
    setImageError(true);
    setThumbnailError(true);
    console.warn(`Failed to load badge image for ${league.strLeague}, switching to fallback`);
    setThumbnailUrl(FALLBACK_IMAGE);
    setIsUsingFallback(true);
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
              ) : isThumbnailLoading && !thumbnailUrl ? (
                <Box
                  sx={{
                    width: 80,
                    height: 80,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'grey.100',
                    borderRadius: 1,
                  }}
                >
                  <CircularProgress size={20} />
                </Box>
              ) : thumbnailUrl ? (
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
                  <Tooltip
                    title={isUsingFallback ? "Generic league badge (original image unavailable)" : `${league.strLeague} badge`}
                    arrow
                  >
                    <Box sx={{ position: 'relative' }}>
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
                            filter: isUsingFallback ? 'grayscale(0.2)' : 'none',
                            '&:hover': {
                              transform: 'scale(1.05)',
                            },
                          }}
                        />
                      </Fade>
                    </Box>
                  </Tooltip>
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
        leagueDetails={modalLeagueDetails || null}
        isLoading={isModalLoading}
      />
    </>
  );
};

export default LeagueCard;
