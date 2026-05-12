const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3001;
const DATA_FILE = path.join(__dirname, 'data.json');

// Caffeine half-life: ~5.7 hours for average adult
const HALF_LIFE_HOURS = 5.7;

app.use(cors());
app.use(express.json());

function readData() {
  if (!fs.existsSync(DATA_FILE)) {
    const initial = {
      entries: [],
      settings: { bedtime: '22:00', wakeTime: '07:00', maxDaily: 400 },
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function calcCaffeine(entries, atTime) {
  return entries.reduce((total, entry) => {
    const hoursElapsed = (atTime - new Date(entry.consumed_at)) / 3_600_000;
    if (hoursElapsed < 0) return total;
    return total + entry.amount_mg * Math.pow(0.5, hoursElapsed / HALF_LIFE_HOURS);
  }, 0);
}

// GET entries — last 7 days, newest first
app.get('/api/entries', (req, res) => {
  const { entries } = readData();
  const cutoff = Date.now() - 7 * 86_400_000;
  const recent = entries
    .filter(e => new Date(e.consumed_at).getTime() > cutoff)
    .sort((a, b) => new Date(b.consumed_at) - new Date(a.consumed_at));
  res.json(recent);
});

// POST new entry
app.post('/api/entries', (req, res) => {
  const { name, amount_mg, consumed_at } = req.body;
  if (!name || !amount_mg || Number(amount_mg) <= 0) {
    return res.status(400).json({ error: 'name and a positive amount_mg are required' });
  }
  const entry = {
    id: uuidv4(),
    name,
    amount_mg: Number(amount_mg),
    consumed_at: consumed_at || new Date().toISOString(),
  };
  const data = readData();
  data.entries.push(entry);
  writeData(data);
  res.status(201).json(entry);
});

// DELETE entry
app.delete('/api/entries/:id', (req, res) => {
  const data = readData();
  const before = data.entries.length;
  data.entries = data.entries.filter(e => e.id !== req.params.id);
  if (data.entries.length === before) {
    return res.status(404).json({ error: 'Entry not found' });
  }
  writeData(data);
  res.json({ success: true });
});

// GET settings
app.get('/api/settings', (req, res) => {
  res.json(readData().settings);
});

// PUT settings
app.put('/api/settings', (req, res) => {
  const data = readData();
  data.settings = { ...data.settings, ...req.body };
  writeData(data);
  res.json(data.settings);
});

// GET caffeine status — current level, sleep impact, chart data
app.get('/api/caffeine/status', (req, res) => {
  const data = readData();
  const now = new Date();

  const currentLevel = calcCaffeine(data.entries, now);

  // Today's total consumed (raw mg, not adjusted for decay)
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);
  const todayTotal = data.entries
    .filter(e => new Date(e.consumed_at) >= startOfDay)
    .reduce((s, e) => s + e.amount_mg, 0);

  // Next bedtime
  const [bedH, bedM] = data.settings.bedtime.split(':').map(Number);
  const bedtime = new Date(now);
  bedtime.setHours(bedH, bedM, 0, 0);
  if (bedtime <= now) bedtime.setDate(bedtime.getDate() + 1);
  const bedtimeLevel = calcCaffeine(data.entries, bedtime);

  // Time caffeine drops below 50 mg
  let clearTime = null;
  if (currentLevel > 50) {
    const hoursUntilClear = HALF_LIFE_HOURS * Math.log2(currentLevel / 50);
    clearTime = new Date(now.getTime() + hoursUntilClear * 3_600_000).toISOString();
  }

  // Recommended last-coffee time: when a 95 mg drink would leave <50 mg at bedtime
  const typicalDrinkMg = 95;
  const hoursBeforeBed = HALF_LIFE_HOURS * Math.log2(typicalDrinkMg / 50);
  const lastCoffeeTime = new Date(bedtime.getTime() - hoursBeforeBed * 3_600_000).toISOString();

  // Chart: next 12 hours, one point every 30 min (25 points)
  const chartData = Array.from({ length: 25 }, (_, i) => {
    const t = new Date(now.getTime() + i * 30 * 60_000);
    return {
      time: t.toISOString(),
      timestamp: t.getTime(),
      caffeine: Math.max(0, Math.round(calcCaffeine(data.entries, t))),
    };
  });

  res.json({
    currentLevel: Math.round(currentLevel),
    todayTotal,
    bedtimeLevel: Math.round(bedtimeLevel),
    bedtime: bedtime.toISOString(),
    clearTime,
    lastCoffeeTime,
    chartData,
  });
});

app.listen(PORT, () => {
  console.log(`Caffeine Tracker API → http://localhost:${PORT}`);
});
