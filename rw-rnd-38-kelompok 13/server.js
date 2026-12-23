const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'feedback.json');
const STATUSES = ['open', 'resolved'];

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---------- Storage (file JSON) ----------
function readData() {
  if (!fs.existsSync(DATA_FILE)) return [];
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeData(list) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2));
}

// ---------- Validasi ----------
// partial = true dipakai saat update: hanya field yang dikirim yang dicek
function validate(body, partial = false) {
  const data = {};
  const errors = [];

  for (const field of ['name', 'eventName']) {
    if (partial && body[field] === undefined) continue;
    const value = typeof body[field] === 'string' ? body[field].trim() : '';
    if (!value) errors.push(`${field} wajib diisi`);
    else if (value.length > 100) errors.push(`${field} maksimal 100 karakter`);
    else data[field] = value;
  }

  if (!partial || body.rating !== undefined) {
    const rating = Number(body.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      errors.push('rating harus angka bulat 1 sampai 5');
    } else data.rating = rating;
  }

  if (body.comment !== undefined) {
    if (typeof body.comment !== 'string') errors.push('comment harus berupa teks');
    else if (body.comment.length > 1000) errors.push('comment maksimal 1000 karakter');
    else data.comment = body.comment.trim();
  }

  if (partial && body.status !== undefined) {
    if (!STATUSES.includes(body.status)) errors.push('status harus "open" atau "resolved"');
    else data.status = body.status;
  }

  return { data, errors };
}

// ---------- API ----------
// Create
app.post('/api/feedback', (req, res) => {
  const { data, errors } = validate(req.body || {});
  if (errors.length) return res.status(400).json({ errors });

  const list = readData();
  const feedback = {
    id: crypto.randomUUID(),
    comment: '',
    ...data,
    status: 'open',
    createdAt: new Date().toISOString(),
  };
  list.push(feedback);
  writeData(list);
  res.status(201).json(feedback);
});

// Read (opsional: ?status=open&search=kata)
app.get('/api/feedback', (req, res) => {
  const { status, search } = req.query;
  let list = readData();

  if (status) list = list.filter((f) => f.status === status);
  if (search) {
    const q = String(search).toLowerCase();
    list = list.filter((f) =>
      [f.name, f.eventName, f.comment].some((v) => v.toLowerCase().includes(q))
    );
  }
  res.json(list);
});

// Update
app.put('/api/feedback/:id', (req, res) => {
  const list = readData();
  const feedback = list.find((f) => f.id === req.params.id);
  if (!feedback) return res.status(404).json({ errors: ['Feedback tidak ditemukan'] });

  const { data, errors } = validate(req.body || {}, true);
  if (errors.length) return res.status(400).json({ errors });

  Object.assign(feedback, data);
  writeData(list);
  res.json(feedback);
});

// Delete
app.delete('/api/feedback/:id', (req, res) => {
  const list = readData();
  const remaining = list.filter((f) => f.id !== req.params.id);
  if (remaining.length === list.length) {
    return res.status(404).json({ errors: ['Feedback tidak ditemukan'] });
  }
  writeData(remaining);
  res.status(204).end();
});

app.listen(PORT, () => console.log(`Server jalan di http://localhost:${PORT}`));
