import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Box, Typography, Grid, Chip,
  Divider, InputAdornment, ToggleButton, ToggleButtonGroup,
} from '@mui/material';
import LocalCafeIcon from '@mui/icons-material/LocalCafe';
import AddIcon from '@mui/icons-material/Add';

const PRESET_DRINKS = [
  { name: 'Espresso',       mg: 63,  emoji: '☕' },
  { name: 'Coffee (8 oz)',  mg: 95,  emoji: '☕' },
  { name: 'Large Coffee',   mg: 190, emoji: '☕' },
  { name: 'Latte',          mg: 63,  emoji: '☕' },
  { name: 'Cappuccino',     mg: 63,  emoji: '☕' },
  { name: 'Cold Brew',      mg: 200, emoji: '🧊' },
  { name: 'Matcha Latte',   mg: 70,  emoji: '🍵' },
  { name: 'Green Tea',      mg: 28,  emoji: '🍵' },
  { name: 'Black Tea',      mg: 47,  emoji: '🍵' },
  { name: 'Red Bull',       mg: 80,  emoji: '⚡' },
  { name: 'Monster',        mg: 160, emoji: '💚' },
  { name: 'Diet Coke',      mg: 46,  emoji: '🥤' },
  { name: 'Coca-Cola',      mg: 34,  emoji: '🥤' },
];

function nowLocal() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function AddEntryDialog({ open, onClose, onAdd }) {
  const [selected, setSelected] = useState(null);
  const [customName, setCustomName] = useState('');
  const [customMg, setCustomMg] = useState('');
  const [time, setTime] = useState(nowLocal);

  const handlePreset = (drink) => {
    setSelected(drink);
    setCustomName('');
    setCustomMg('');
  };

  const handleCustomChange = () => setSelected(null);

  const isCustomValid = customName.trim() && Number(customMg) > 0;
  const canSubmit = selected || isCustomValid;

  const handleSubmit = () => {
    const name = selected ? selected.name : customName.trim();
    const amount_mg = selected ? selected.mg : Number(customMg);
    onAdd({ name, amount_mg, consumed_at: new Date(time).toISOString() });
    setSelected(null);
    setCustomName('');
    setCustomMg('');
    setTime(nowLocal());
  };

  const handleClose = () => {
    onClose();
    setSelected(null);
    setCustomName('');
    setCustomMg('');
    setTime(nowLocal());
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <LocalCafeIcon color="primary" />
        Log Caffeine Intake
      </DialogTitle>

      <DialogContent>
        <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1.5 }}>
          Quick select
        </Typography>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2.5 }}>
          {PRESET_DRINKS.map(drink => (
            <Chip
              key={drink.name}
              label={`${drink.emoji} ${drink.name} · ${drink.mg} mg`}
              onClick={() => handlePreset(drink)}
              variant={selected?.name === drink.name ? 'filled' : 'outlined'}
              color={selected?.name === drink.name ? 'primary' : 'default'}
              sx={{ cursor: 'pointer', transition: 'all 0.15s' }}
            />
          ))}
        </Box>

        <Divider sx={{ mb: 2.5 }}>
          <Typography variant="caption" color="text.disabled" sx={{ px: 1 }}>
            OR ENTER CUSTOM
          </Typography>
        </Divider>

        <Grid container spacing={2}>
          <Grid item xs={7}>
            <TextField
              label="Drink Name"
              fullWidth
              size="small"
              value={customName}
              onChange={e => { setCustomName(e.target.value); handleCustomChange(); }}
              placeholder="e.g. Double Espresso"
            />
          </Grid>
          <Grid item xs={5}>
            <TextField
              label="Amount"
              fullWidth
              size="small"
              type="number"
              value={customMg}
              onChange={e => { setCustomMg(e.target.value); handleCustomChange(); }}
              InputProps={{ endAdornment: <InputAdornment position="end">mg</InputAdornment> }}
              inputProps={{ min: 1, max: 2000 }}
            />
          </Grid>
        </Grid>

        <TextField
          label="Time Consumed"
          type="datetime-local"
          fullWidth
          size="small"
          value={time}
          onChange={e => setTime(e.target.value)}
          sx={{ mt: 2 }}
          InputLabelProps={{ shrink: true }}
        />

        {canSubmit && (
          <Box sx={{
            mt: 2, px: 2, py: 1.5,
            bgcolor: 'rgba(255,140,0,0.1)',
            border: '1px solid rgba(255,140,0,0.3)',
            borderRadius: 1.5,
          }}>
            <Typography variant="body2">
              <strong>{selected ? selected.name : customName}</strong>
              {' · '}
              <span style={{ color: '#FF8C00', fontWeight: 600 }}>
                {selected ? selected.mg : customMg} mg
              </span>
            </Typography>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button onClick={handleClose} color="inherit">Cancel</Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!canSubmit}
          startIcon={<AddIcon />}
        >
          Add Entry
        </Button>
      </DialogActions>
    </Dialog>
  );
}
