import React from 'react';
import {
  Card, CardContent, Typography, Box, Stack, Divider, LinearProgress,
} from '@mui/material';
import NightsStayIcon from '@mui/icons-material/NightsStay';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CoffeeIcon from '@mui/icons-material/LocalCafe';

function fmt(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function impactMeta(mg) {
  if (mg < 50)  return { label: 'Minimal',  color: '#4caf50', Icon: CheckCircleOutlineIcon,
    desc: 'Caffeine should have little to no effect on your sleep.' };
  if (mg < 100) return { label: 'Light',    color: '#8bc34a', Icon: WarningAmberIcon,
    desc: 'Slight increase in sleep latency possible.' };
  if (mg < 200) return { label: 'Moderate', color: '#ffc107', Icon: WarningAmberIcon,
    desc: 'Falling asleep may take longer. Sleep quality reduced.' };
  return         { label: 'Severe',  color: '#f44336', Icon: ErrorOutlineIcon,
    desc: 'Significant sleep disruption likely. Try sleeping later or cutting off sooner.' };
}

function Row({ icon: Icon, label, value, valueColor }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 0.75 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Icon sx={{ fontSize: 18, color: 'text.disabled' }} />
        <Typography variant="body2" color="text.secondary">{label}</Typography>
      </Box>
      <Typography variant="body2" fontWeight={600} color={valueColor || 'text.primary'}>
        {value}
      </Typography>
    </Box>
  );
}

export default function SleepImpact({ status, settings }) {
  if (!status || !settings) return null;

  const { bedtimeLevel, bedtime, clearTime, lastCoffeeTime } = status;
  const { label, color, Icon, desc } = impactMeta(bedtimeLevel);

  // Progress bar: 0–300 mg range
  const barValue = Math.min((bedtimeLevel / 300) * 100, 100);

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 2, pt: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <NightsStayIcon sx={{ color: 'primary.main' }} />
          <Typography variant="h6" fontWeight={600}>Sleep Impact</Typography>
        </Box>

        {/* Impact badge */}
        <Box sx={{
          p: 2, borderRadius: 2,
          bgcolor: color + '18',
          border: `1px solid ${color}40`,
          display: 'flex', gap: 1.5, alignItems: 'flex-start',
        }}>
          <Icon sx={{ color, mt: 0.25, flexShrink: 0 }} />
          <Box>
            <Typography fontWeight={700} color={color} gutterBottom={false}>
              {label} Impact at Bedtime
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              {desc}
            </Typography>
          </Box>
        </Box>

        {/* Caffeine-at-bedtime bar */}
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="caption" color="text.secondary">Caffeine at bedtime</Typography>
            <Typography variant="caption" fontWeight={700} color={color}>
              ~{bedtimeLevel} mg
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={barValue}
            sx={{
              height: 8, borderRadius: 4,
              bgcolor: 'rgba(255,255,255,0.08)',
              '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 4 },
            }}
          />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
            <Typography variant="caption" color="text.disabled">0</Typography>
            <Typography variant="caption" color="text.disabled" sx={{ color: '#4caf50' }}>
              50mg threshold
            </Typography>
            <Typography variant="caption" color="text.disabled">300+</Typography>
          </Box>
        </Box>

        <Divider />

        <Stack spacing={0}>
          <Row icon={NightsStayIcon}  label="Bedtime"                  value={fmt(bedtime)} />
          <Row icon={AccessTimeIcon}  label="Drops below 50 mg"        value={clearTime ? fmt(clearTime) : 'Already clear'} valueColor={clearTime ? undefined : '#4caf50'} />
          <Row icon={CoffeeIcon}      label="Last coffee for good sleep" value={fmt(lastCoffeeTime)} valueColor="primary.main" />
        </Stack>
      </CardContent>
    </Card>
  );
}
