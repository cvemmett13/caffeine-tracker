import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Typography, Box, Stack, Divider, Slider,
} from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';
import NightsStayIcon from '@mui/icons-material/NightsStay';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import LocalCafeIcon from '@mui/icons-material/LocalCafe';

const SLIDER_MARKS = [
  { value: 200, label: '200' },
  { value: 400, label: '400 (FDA rec.)' },
  { value: 600, label: '600' },
];

export default function SettingsDialog({ open, onClose, settings, onSave }) {
  const [bedtime, setBedtime]   = useState('22:00');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [maxDaily, setMaxDaily] = useState(400);

  useEffect(() => {
    if (settings && open) {
      setBedtime(settings.bedtime  ?? '22:00');
      setWakeTime(settings.wakeTime ?? '07:00');
      setMaxDaily(settings.maxDaily ?? 400);
    }
  }, [settings, open]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <SettingsIcon color="primary" />
        Settings
      </DialogTitle>

      <DialogContent>
        <Stack spacing={3}>
          {/* Sleep schedule */}
          <Box>
            <Typography variant="subtitle2" fontWeight={600} gutterBottom>
              Sleep Schedule
            </Typography>
            <Stack direction="row" spacing={2}>
              <TextField
                label="Bedtime"
                type="time"
                fullWidth
                size="small"
                value={bedtime}
                onChange={e => setBedtime(e.target.value)}
                InputLabelProps={{ shrink: true }}
                InputProps={{ startAdornment: <NightsStayIcon sx={{ fontSize: 18, mr: 0.5, color: 'text.disabled' }} /> }}
              />
              <TextField
                label="Wake Time"
                type="time"
                fullWidth
                size="small"
                value={wakeTime}
                onChange={e => setWakeTime(e.target.value)}
                InputLabelProps={{ shrink: true }}
                InputProps={{ startAdornment: <WbSunnyIcon sx={{ fontSize: 18, mr: 0.5, color: 'text.disabled' }} /> }}
              />
            </Stack>
          </Box>

          <Divider />

          {/* Daily limit */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <LocalCafeIcon sx={{ fontSize: 18, color: 'text.disabled' }} />
              <Typography variant="subtitle2" fontWeight={600}>
                Daily Caffeine Limit: <span style={{ color: '#FF8C00' }}>{maxDaily} mg</span>
              </Typography>
            </Box>
            <Typography variant="caption" color="text.secondary">
              The FDA considers up to 400 mg/day safe for most healthy adults.
            </Typography>
            <Slider
              value={maxDaily}
              onChange={(_, v) => setMaxDaily(v)}
              min={100}
              max={800}
              step={25}
              marks={SLIDER_MARKS}
              valueLabelDisplay="auto"
              color="primary"
              sx={{ mt: 2 }}
            />
          </Box>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button onClick={onClose} color="inherit">Cancel</Button>
        <Button onClick={() => onSave({ bedtime, wakeTime, maxDaily })} variant="contained">
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}
