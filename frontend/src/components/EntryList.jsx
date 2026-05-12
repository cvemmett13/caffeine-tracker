import React from 'react';
import {
  Card, CardContent, Typography, List, ListItem, ListItemText,
  IconButton, Chip, Box, Divider,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import LocalCafeIcon from '@mui/icons-material/LocalCafe';
import HistoryIcon from '@mui/icons-material/History';

function timeAgo(iso) {
  const mins = Math.floor((Date.now() - new Date(iso)) / 60_000);
  if (mins < 1)  return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h < 24)    return m ? `${h}h ${m}m ago` : `${h}h ago`;
  return new Date(iso).toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function groupByDate(entries) {
  const groups = new Map();
  for (const e of entries) {
    const key = new Date(e.consumed_at).toLocaleDateString([], {
      weekday: 'long', month: 'short', day: 'numeric',
    });
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(e);
  }
  return [...groups.entries()];
}

export default function EntryList({ entries, onDelete }) {
  const groups = groupByDate(entries);

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <HistoryIcon sx={{ color: 'primary.main' }} />
          <Typography variant="h6" fontWeight={600}>Recent Entries</Typography>
          {entries.length > 0 && (
            <Chip label={entries.length} size="small" sx={{ ml: 'auto', bgcolor: 'rgba(255,140,0,0.15)', color: 'primary.main' }} />
          )}
        </Box>

        {entries.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 5 }}>
            <LocalCafeIcon sx={{ fontSize: 52, color: 'text.disabled', mb: 1 }} />
            <Typography color="text.secondary" fontWeight={500}>No entries yet</Typography>
            <Typography variant="body2" color="text.disabled" mt={0.5}>
              Tap the + button to log your first drink!
            </Typography>
          </Box>
        ) : (
          groups.map(([date, dayEntries], gi) => (
            <Box key={date}>
              {gi > 0 && <Divider sx={{ my: 1.5 }} />}
              <Typography
                variant="overline"
                color="text.disabled"
                sx={{ px: 1, display: 'block', mb: 0.5, letterSpacing: 1 }}
              >
                {date}
              </Typography>
              <List dense disablePadding>
                {dayEntries.map(entry => (
                  <ListItem
                    key={entry.id}
                    sx={{
                      borderRadius: 1.5, px: 1,
                      '&:hover': { bgcolor: 'rgba(255,255,255,0.04)' },
                      transition: 'background 0.15s',
                    }}
                  >
                    <LocalCafeIcon sx={{ mr: 1.5, color: 'primary.main', fontSize: 20, flexShrink: 0 }} />
                    <ListItemText
                      primary={
                        <Typography fontWeight={500} fontSize={14}>{entry.name}</Typography>
                      }
                      secondary={
                        <Typography variant="caption" color="text.disabled">
                          {timeAgo(entry.consumed_at)}
                        </Typography>
                      }
                    />
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Chip
                        label={`${entry.amount_mg} mg`}
                        size="small"
                        sx={{ bgcolor: 'rgba(255,140,0,0.15)', color: 'primary.main' }}
                      />
                      <IconButton
                        size="small"
                        onClick={() => onDelete(entry.id)}
                        sx={{ color: 'text.disabled', '&:hover': { color: 'error.main' } }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </ListItem>
                ))}
              </List>
            </Box>
          ))
        )}
      </CardContent>
    </Card>
  );
}
