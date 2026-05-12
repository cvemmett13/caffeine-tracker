const BASE = '/api';

async function json(res) {
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || res.statusText);
  }
  return res.json();
}

export const getEntries = () =>
  fetch(`${BASE}/entries`).then(json);

export const addEntry = (entry) =>
  fetch(`${BASE}/entries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(entry),
  }).then(json);

export const deleteEntry = (id) =>
  fetch(`${BASE}/entries/${id}`, { method: 'DELETE' }).then(json);

export const getSettings = () =>
  fetch(`${BASE}/settings`).then(json);

export const updateSettings = (settings) =>
  fetch(`${BASE}/settings`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings),
  }).then(json);

export const getCaffeineStatus = () =>
  fetch(`${BASE}/caffeine/status`).then(json);
