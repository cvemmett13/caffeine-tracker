import React, { useState, useEffect, useCallback } from 'react';
import {
  AppBar, Toolbar, Typography, IconButton, Box,
  Grid, Fab, Container, Tooltip, CircularProgress, Snackbar, Alert,
} from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';
import AddIcon from '@mui/icons-material/Add';
import LocalCafeIcon from '@mui/icons-material/LocalCafe';

import {
  getEntries, getCaffeineStatus, getSettings,
  addEntry, deleteEntry, updateSettings,
} from './api';
import CaffeineGauge from './components/CaffeineGauge';
import SleepImpact from './components/SleepImpact';
import CaffeineChart from './components/CaffeineChart';
import EntryList from './components/EntryList';
import AddEntryDialog from './components/AddEntryDialog';
import SettingsDialog from './components/SettingsDialog';

export default function App() {
  const [entries, setEntries] = useState([]);
  const [status, setStatus] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [e, s, cfg] = await Promise.all([
        getEntries(),
        getCaffeineStatus(),
        getSettings(),
      ]);
      setEntries(e);
      setStatus(s);
      setSettings(cfg);
    } catch (err) {
      setError('Could not connect to backend. Is the server running?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 60_000);
    return () => clearInterval(timer);
  }, [refresh]);

  const handleAdd = async (entry) => {
    try {
      await addEntry(entry);
      setAddOpen(false);
      refresh();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteEntry(id);
      refresh();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveSettings = async (newSettings) => {
    try {
      await updateSettings(newSettings);
      setSettingsOpen(false);
      refresh();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', gap: 2 }}>
        <CircularProgress color="primary" />
        <Typography color="text.secondary">Connecting to server…</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{ bgcolor: 'background.paper', borderBottom: '1px solid rgba(255,255,255,0.07)' }}
      >
        <Toolbar>
          <LocalCafeIcon sx={{ color: 'primary.main', mr: 1.5, fontSize: 28 }} />
          <Typography variant="h6" fontWeight={700} sx={{ flexGrow: 1, letterSpacing: '-0.3px' }}>
            Caffeine Tracker
          </Typography>
          <Tooltip title="Settings">
            <IconButton onClick={() => setSettingsOpen(true)} color="inherit">
              <SettingsIcon />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 3, pb: 12 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <CaffeineGauge
              currentLevel={status?.currentLevel ?? 0}
              todayTotal={status?.todayTotal ?? 0}
              maxDaily={settings?.maxDaily ?? 400}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <SleepImpact status={status} settings={settings} />
          </Grid>
          <Grid item xs={12}>
            <CaffeineChart
              chartData={status?.chartData ?? []}
              bedtime={status?.bedtime}
            />
          </Grid>
          <Grid item xs={12}>
            <EntryList entries={entries} onDelete={handleDelete} />
          </Grid>
        </Grid>
      </Container>

      <Fab
        color="primary"
        onClick={() => setAddOpen(true)}
        sx={{
          position: 'fixed', bottom: 28, right: 28,
          boxShadow: '0 0 20px rgba(255,140,0,0.4)',
        }}
      >
        <AddIcon />
      </Fab>

      <AddEntryDialog open={addOpen} onClose={() => setAddOpen(false)} onAdd={handleAdd} />
      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onSave={handleSaveSettings}
      />

      <Snackbar open={!!error} autoHideDuration={5000} onClose={() => setError(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity="error" onClose={() => setError(null)}>{error}</Alert>
      </Snackbar>
    </Box>
  );
}
