# BNCC Internal Event Feedback System

Website CRUD untuk mengumpulkan dan mengelola feedback peserta acara internal BNCC.

## Anggota & Pembagian Tugas
| Nama | Role | Tugas |
|---|---|---|
| Angely Salsabila | Backend Developer | Express API, validasi, penyimpanan JSON |
| Timothy Christopher Theo | Frontend Developer | Form feedback dan styling |
| Anindia Rahma Dewi | Frontend Developer | Admin Panel, testing, dokumentasi |

## Cara Run Lokal
Butuh Node.js 18.11 atau lebih baru.

```bash
npm i
npm run dev      # atau: node server.js
```
Buka http://localhost:3000 (form) dan http://localhost:3000/admin.html (admin).

## Arsitektur
Frontend (HTML/CSS/Vanilla JS) ↔ Backend (Express) ↔ File JSON (`data/feedback.json`)

## Data
`id`, `name`, `eventName`, `rating` (1–5), `comment` (opsional), `status` (`open` | `resolved`, default `open`), `createdAt`

## API
| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/feedback` | Buat feedback |
| GET | `/api/feedback?status=&search=` | List, filter, dan cari |
| PUT | `/api/feedback/:id` | Ubah status atau isi feedback |
| DELETE | `/api/feedback/:id` | Hapus feedback |

Catatan: Admin Panel sengaja tanpa login (demo).

## Screenshot
Data pada screenshot hanya contoh.

### Form Feedback
![Form](screenshots/form.png)

### Admin Panel
![Admin](screenshots/admin.png)

