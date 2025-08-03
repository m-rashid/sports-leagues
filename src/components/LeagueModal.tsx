import React from 'react';
import {
  Modal,
  Box,
  Typography,
  IconButton,
  Paper,
  Chip,
  Stack,
  Divider,
  Fade,
  Backdrop
} from '@mui/material';
import {
  Close as CloseIcon,
  SportsBaseball as SportsIcon,
  Public as PublicIcon
} from '@mui/icons-material';
import { LeagueDetails } from '../types/League';

interface LeagueModalProps {
  open: boolean;
  onClose: () => void;
  leagueDetails: LeagueDetails | null;
  isLoading: boolean;
}

const LeagueModal: React.FC<LeagueModalProps> = ({
  open,
  onClose,
  leagueDetails,
  isLoading
}) => {
  if (!leagueDetails && !isLoading) return null;

  const modalStyle = {
    position: 'absolute' as 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: { xs: '90%', sm: '80%', md: '60%', lg: '50%' },
    maxWidth: 600,
    maxHeight: '90vh',
    overflow: 'auto',
    bgcolor: 'background.paper',
    borderRadius: 3,
    boxShadow: 24,
    p: 0,
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
      aria-labelledby="league-modal-title"
      aria-describedby="league-modal-description"
    >
      <Fade in={open}>
        <Paper sx={modalStyle} elevation={8} role="dialog">
          {/* Header */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              p: 3,
              pb: 2,
            }}
          >
            <Box sx={{ flex: 1, mr: 2 }}>
              <Typography 
                id="league-modal-title"
                variant="h5" 
                component="h2" 
                gutterBottom 
                sx={{ fontWeight: 600 }}
              >
                {leagueDetails?.strLeague || 'Loading...'}
              </Typography>
              {leagueDetails?.strSport && (
                <Chip
                  icon={<SportsIcon />}
                  label={leagueDetails.strSport}
                  color="primary"
                  size="small"
                  sx={{ mb: 1 }}
                />
              )}
            </Box>
            <IconButton
              onClick={onClose}
              aria-label="close"
              sx={{
                color: 'grey.500',
                '&:hover': { bgcolor: 'grey.100' },
              }}
            >
              <CloseIcon />
            </IconButton>
          </Box>

          <Divider />

          <Box id="league-modal-description" sx={{ p: 3 }}>
            {isLoading ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body1" color="text.secondary">
                  Loading league details...
                </Typography>
              </Box>
            ) : leagueDetails ? (
              <Stack spacing={3}>
                {(leagueDetails.strBadge || leagueDetails.strLogo || leagueDetails.strTrophy) && (
                  <Box sx={{ textAlign: 'center' }}>
                    <Box
                      component="img"
                      src={leagueDetails.strBadge || leagueDetails.strLogo || leagueDetails.strTrophy}
                      alt={`${leagueDetails.strLeague} logo`}
                      sx={{
                        maxWidth: 120,
                        maxHeight: 120,
                        width: 'auto',
                        height: 'auto',
                        objectFit: 'contain',
                        borderRadius: 2,
                        boxShadow: 2,
                      }}
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                      }}
                    />
                  </Box>
                )}

                {leagueDetails.strLeagueAlternate && (
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Also known as:
                    </Typography>
                    <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
                      {leagueDetails.strLeagueAlternate}
                    </Typography>
                  </Box>
                )}

                <Stack spacing={2}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <SportsIcon color="action" fontSize="small" />
                    <Typography variant="body2">
                      <strong>Sport:</strong> {leagueDetails.strSport}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PublicIcon color="action" fontSize="small" />
                    <Typography variant="body2">
                      <strong>League ID:</strong> {leagueDetails.idLeague}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PublicIcon color="action" fontSize="small" />
                    <Typography variant="body2">
                      <strong>Country:</strong> {leagueDetails.strCountry}
                    </Typography>
                  </Box>
                </Stack>

                <Box sx={{ mt: 3, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                    League information provided by The Sports DB
                  </Typography>
                </Box>
              </Stack>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body1" color="error">
                  Failed to load league details
                </Typography>
              </Box>
            )}
          </Box>
        </Paper>
      </Fade>
    </Modal>
  );
};

export default LeagueModal;
