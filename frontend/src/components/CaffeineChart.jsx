import React, { useMemo } from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, ResponsiveContainer,
} from 'recharts';

function fmtTime(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { timestamp, caffeine } = payload[0].payload;
  return (
    <Box sx={{
      bgcolor: '#252525', border: '1px solid rgba(255,255,255,0.12)',
      borderRadius: 1.5, px: 1.5, py: 1,
    }}>
      <Typography variant="caption" color="text.secondary">{fmtTime(timestamp)}</Typography>
      <Typography fontWeight={700} color="#FF8C00" fontSize={15}>{caffeine} mg</Typography>
    </Box>
  );
}

export default function CaffeineChart({ chartData, bedtime }) {
  const bedtimeTs = bedtime ? new Date(bedtime).getTime() : null;

  const maxY = useMemo(() => {
    const peak = Math.max(...chartData.map(d => d.caffeine), 100);
    return Math.ceil(peak / 50) * 50 + 50;
  }, [chartData]);

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          Caffeine Over the Next 12 Hours
        </Typography>

        <Box sx={{ height: 230, mt: 1 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="cafGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#FF8C00" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#FF8C00" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />

              <XAxis
                dataKey="timestamp"
                type="number"
                scale="time"
                domain={['dataMin', 'dataMax']}
                tickFormatter={fmtTime}
                tick={{ fill: '#666', fontSize: 11 }}
                tickCount={7}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, maxY]}
                tick={{ fill: '#666', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={v => `${v}`}
              />

              <Tooltip content={<CustomTooltip />} />

              {/* 50 mg sleep-quality threshold */}
              <ReferenceLine
                y={50}
                stroke="#4caf50"
                strokeDasharray="5 4"
                strokeWidth={1.5}
                label={{ value: '50 mg', fill: '#4caf50', fontSize: 11, position: 'insideTopRight' }}
              />

              {/* 200 mg significant impact line */}
              <ReferenceLine
                y={200}
                stroke="#ffc107"
                strokeDasharray="5 4"
                strokeWidth={1.5}
                label={{ value: '200 mg', fill: '#ffc107', fontSize: 11, position: 'insideTopRight' }}
              />

              {/* Bedtime marker */}
              {bedtimeTs && (
                <ReferenceLine
                  x={bedtimeTs}
                  stroke="#9c27b0"
                  strokeDasharray="5 4"
                  strokeWidth={1.5}
                  label={{ value: 'Bedtime', fill: '#9c27b0', fontSize: 11, position: 'insideTopLeft' }}
                />
              )}

              <Area
                type="monotone"
                dataKey="caffeine"
                stroke="#FF8C00"
                strokeWidth={2.5}
                fill="url(#cafGrad)"
                dot={false}
                activeDot={{ r: 5, fill: '#FF8C00', strokeWidth: 0 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Box>
      </CardContent>
    </Card>
  );
}
