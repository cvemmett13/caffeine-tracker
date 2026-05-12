import React from 'react';
import { Card, CardContent, Box, Typography, Chip, Divider } from '@mui/material';

// Gauge geometry — 240° arc, 8 o'clock → 4 o'clock clockwise through 12 o'clock
const CX = 120, CY = 95, R = 80, SW = 16;
const START_DEG = 150, SWEEP_DEG = 240;
const MAX_MG = 500;

const toRad = d => d * Math.PI / 180;
const polar = (deg, r = R) => ({
  x: CX + r * Math.cos(toRad(deg)),
  y: CY + r * Math.sin(toRad(deg)),
});

function arcPath(startDeg, sweepDeg) {
  if (sweepDeg <= 0) return null;
  const s = polar(startDeg);
  const e = polar(startDeg + sweepDeg);
  const large = sweepDeg > 180 ? 1 : 0;
  return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${R} ${R} 0 ${large} 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
}

function levelMeta(mg) {
  if (mg < 100) return { label: 'Low',       color: '#4caf50' };
  if (mg < 200) return { label: 'Moderate',  color: '#ffc107' };
  if (mg < 350) return { label: 'High',      color: '#ff5722' };
  return           { label: 'Excessive',     color: '#f44336' };
}

// Static tick lines at key mg thresholds
const TICKS = [100, 200, 300, 400];

export default function CaffeineGauge({ currentLevel, todayTotal, maxDaily }) {
  const fraction = Math.min(Math.max(currentLevel / MAX_MG, 0), 0.999);
  const valueSweep = fraction * SWEEP_DEG;
  const { label, color } = levelMeta(currentLevel);

  const bgPath = arcPath(START_DEG, SWEEP_DEG);
  const fgPath = arcPath(START_DEG, valueSweep);
  const tipPt  = polar(START_DEG + valueSweep);

  const overLimit = todayTotal > maxDaily;

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5, pt: 3 }}>
        <Typography variant="h6" color="text.secondary" fontWeight={600}>
          Current Caffeine Level
        </Typography>

        <svg width={240} height={160} style={{ overflow: 'visible' }}>
          <defs>
            <filter id="arc-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Background track */}
          <path d={bgPath} fill="none" stroke="rgba(255,255,255,0.08)"
            strokeWidth={SW} strokeLinecap="round" />

          {/* Tick marks */}
          {TICKS.map(mg => {
            const tickFrac = mg / MAX_MG;
            const deg = START_DEG + tickFrac * SWEEP_DEG;
            const inner = polar(deg, R - SW / 2 - 2);
            const outer = polar(deg, R + SW / 2 + 2);
            return (
              <line key={mg}
                x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y}
                stroke="rgba(255,255,255,0.25)" strokeWidth={1.5}
              />
            );
          })}

          {/* Value arc */}
          {fgPath && (
            <path d={fgPath} fill="none" stroke={color}
              strokeWidth={SW} strokeLinecap="round"
              filter="url(#arc-glow)"
            />
          )}

          {/* Glowing tip dot */}
          {fraction > 0.01 && (
            <circle cx={tipPt.x} cy={tipPt.y} r={SW / 2 + 1} fill={color}
              opacity={0.9} filter="url(#arc-glow)" />
          )}

          {/* Center readout */}
          <text x={CX} y={CY - 6} textAnchor="middle"
            fill="white" fontSize={38} fontWeight="700" fontFamily="Inter, sans-serif">
            {currentLevel}
          </text>
          <text x={CX} y={CY + 16} textAnchor="middle"
            fill="rgba(255,255,255,0.45)" fontSize={12} fontFamily="Inter, sans-serif">
            mg in system
          </text>
        </svg>

        <Chip
          label={label}
          size="small"
          sx={{ bgcolor: color + '28', color, border: `1px solid ${color}55` }}
        />

        <Divider flexItem sx={{ mt: 0.5 }} />

        <Box sx={{ display: 'flex', gap: 4, py: 0.5 }}>
          <Box textAlign="center">
            <Typography variant="h5" fontWeight={700} color="primary.main">
              {todayTotal}mg
            </Typography>
            <Typography variant="caption" color="text.secondary">consumed today</Typography>
          </Box>
          <Divider orientation="vertical" flexItem />
          <Box textAlign="center">
            <Typography variant="h5" fontWeight={700}
              color={overLimit ? 'error.main' : 'text.primary'}>
              {maxDaily}mg
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {overLimit ? 'limit exceeded!' : 'daily limit'}
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
