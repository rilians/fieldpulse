# FieldPulse — Final Build (siap deploy)

Versi final statis Command Center FieldPulse: editorial modern / Swiss grid,
kertas `#FAF9F6`, tinta `#111214`, aksen `#D94E28`, font lokal
Fraunces + Archivo + IBM Plex Mono (tanpa CDN), mode terang/gelap,
Command Palette `Ctrl+K`, KPI strip, Task Focus Card + watermark progres,
Operations Brief dengan one-click Approve/Reject, peta live, dispatch
timeline Gantt, field update mobile, dan ekspor CSV/PDF/ringkasan.

## Struktur

```
index.html          markup + view (Dashboard, Tasks, Dispatch, Live map,
                    Technicians, Service points, Customers, Reports,
                    Field update, Settings, Help)
styles.css          sistem desain editorial V4
app.js              state, SLA risk engine (PRD §3), rendering, interaksi
assets/fonts/       font lokal (woff2) + lisensi OFL
assets/favicon.svg
supabase/schema.sql skema PostgreSQL sesuai ERD PRD §5.2 (6 tabel, enum,
                    index, fungsi recompute_task_risk, view dashboard, seed)
vercel.json         konfigurasi deploy statis Vercel + header cache
```

Tidak ada build step dan tidak ada dependensi eksternal: `index.html` +
`styles.css` + `app.js` + `assets/` langsung bisa disajikan oleh web server
statis apa pun.

## Jalankan lokal

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

atau `npx serve .` / `vercel dev`.

## Deploy ke Vercel

**Opsi A — dashboard (paling mudah):** buka vercel.com → Add New → Project →
Upload folder `fieldpulse-final/` (atau isi zip-nya). Framework: *Other*,
build command kosong, output directory `.`. Selesai — `vercel.json` sudah
mengatur header keamanan dan cache immutable untuk `/assets/`.

**Opsi B — CLI:**

```bash
cd fieldpulse-final
npm i -g vercel   # bila belum ada
vercel --prod
```

**Opsi C — Git:** push folder ini ke repo GitHub/GitLab, lalu import di
Vercel. Setiap push ke branch utama akan auto-deploy.

Catatan: deploy otomatis lewat konektor Arena saat ini tertahan karena
token Vercel tidak memiliki scope pembuatan project
(`Access denied … lacks permission`) — periksa scope token di
Vercel → Settings → Tokens bila ingin memakai jalur itu.

## Database (Supabase)

Project `fieldpulse` (ref `qghhzpnndmhytqwybqay`, `ap-southeast-1`) sudah
dibuat dan skema pada `supabase/schema.sql` sudah diterapkan
(6 tabel inti, 5 zona, 9 user, 8 service point).
Password database ada di `fieldpulse/supabase/.db-password.txt` pada
workspace asal — pindahkan ke password manager lalu hapus file tersebut.

## Status kejujuran rilis

| Area | Status |
|---|---|
| UI/UX editorial V4, navigasi, semua view | ✅ Final |
| Interaksi (filter KPI, approve/reject, field update, ekspor, palette, dark mode) | ✅ Berfungsi penuh di frontend |
| Font lokal, favicon, meta, cache headers | ✅ Final |
| Skema DB + risk engine SQL | ✅ Final & terpasang di Supabase |
| Data live dari Supabase (frontend ↔ backend) | ⏳ State layer frontend masih meniru kontrak API PRD §6.2; sambungkan ke endpoint/Supabase client untuk go-live penuh |
| Auth JWT/RBAC sungguhan | ⏳ Belum — RLS disiapkan, policy produksi perlu disesuaikan dengan klaim JWT |
| Deploy Vercel via konektor | ⏳ Terhalang scope token; deploy manual/CLI dari paket ini siap |

Jadi: **siap di-build & deploy sebagai MVP produksi**, dengan dua langkah
lanjutan yang disengaja (koneksi data live + auth) sebelum dipakai operasional nyata.
