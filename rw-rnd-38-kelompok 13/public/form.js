const form = document.getElementById('feedback-form');
const message = document.getElementById('message');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(form));
  try {
    const res = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.errors.join(', '));
    form.reset();
    message.textContent = 'Terima kasih, feedback kamu sudah terkirim!';
    message.className = 'resolved';
  } catch (err) {
    message.textContent = `Gagal mengirim: ${err.message}`;
    message.className = 'danger';
  }
});
