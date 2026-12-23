const rows = document.getElementById('rows');
const info = document.getElementById('info');
const search = document.getElementById('search');
const statusFilter = document.getElementById('status-filter');

async function request(url, options) {
  const res = await fetch(url, options);
  if (res.status === 204) return null;
  const result = await res.json();
  if (!res.ok) throw new Error(result.errors.join(', '));
  return result;
}

const update = (id, changes) =>
  request(`/api/feedback/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes),
  });

// textContent dipakai supaya input user tidak dijalankan sebagai HTML
function cell(text, className) {
  const td = document.createElement('td');
  td.textContent = text;
  if (className) td.className = className;
  return td;
}

function button(label, onClick, className) {
  const b = document.createElement('button');
  b.textContent = label;
  if (className) b.className = className;
  b.addEventListener('click', async () => {
    try {
      await onClick();
      await load();
    } catch (err) {
      info.textContent = `Gagal: ${err.message}`;
    }
  });
  return b;
}

async function edit(f) {
  const eventName = prompt('Nama acara:', f.eventName);
  if (eventName === null) return;
  const rating = prompt('Rating (1-5):', f.rating);
  if (rating === null) return;
  const comment = prompt('Komentar:', f.comment);
  if (comment === null) return;
  await update(f.id, { eventName, rating: Number(rating), comment });
}

async function load() {
  const params = new URLSearchParams({ search: search.value, status: statusFilter.value });
  const list = await request(`/api/feedback?${params}`);
  info.textContent = list.length ? `${list.length} feedback` : 'Tidak ada feedback.';

  rows.replaceChildren(...list.map((f) => {
    const tr = document.createElement('tr');
    const actions = document.createElement('td');
    const next = f.status === 'open' ? 'resolved' : 'open';
    actions.append(
      button(`Tandai ${next}`, () => update(f.id, { status: next })),
      button('Edit', () => edit(f)),
      button('Hapus', async () => {
        if (confirm(`Hapus feedback dari ${f.name}?`)) {
          await request(`/api/feedback/${f.id}`, { method: 'DELETE' });
        }
      }, 'danger')
    );
    tr.append(cell(f.name), cell(f.eventName), cell(f.rating), cell(f.comment, 'comment'), cell(f.status, f.status), actions);
    return tr;
  }));
}

search.addEventListener('input', load);
statusFilter.addEventListener('change', load);
load();
