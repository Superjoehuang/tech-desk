const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data', 'widgets.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Load widgets data
function loadWidgets() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (e) {
    return { widgets: [] };
  }
}

// Save widgets data
function saveWidgets(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// GET /api/widgets - Get all widgets
app.get('/api/widgets', (req, res) => {
  const data = loadWidgets();
  res.json(data);
});

// POST /api/widgets - Add widget
app.post('/api/widgets', (req, res) => {
  const data = loadWidgets();
  const widget = {
    id: Date.now().toString(),
    type: req.body.type || 'memo',
    title: req.body.title || '新挂件',
    config: req.body.config || {},
    position: req.body.position || { x: 0, y: 0 },
    size: req.body.size || { w: 1, h: 1 }
  };
  data.widgets.push(widget);
  saveWidgets(data);
  res.json(widget);
});

// PUT /api/widgets/:id - Update widget
app.put('/api/widgets/:id', (req, res) => {
  const data = loadWidgets();
  const idx = data.widgets.findIndex(w => w.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Widget not found' });
  data.widgets[idx] = { ...data.widgets[idx], ...req.body };
  saveWidgets(data);
  res.json(data.widgets[idx]);
});

// DELETE /api/widgets/:id - Delete widget
app.delete('/api/widgets/:id', (req, res) => {
  const data = loadWidgets();
  data.widgets = data.widgets.filter(w => w.id !== req.params.id);
  saveWidgets(data);
  res.json({ ok: true });
});

// POST /api/widgets/reorder - Reorder widgets
app.post('/api/widgets/reorder', (req, res) => {
  const data = loadWidgets();
  data.widgets = req.body.widgets || [];
  saveWidgets(data);
  res.json({ ok: true });
});

// Init data dir
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
  saveWidgets({ widgets: [] });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`TechDesk v2 running on http://0.0.0.0:${PORT}`);
});
