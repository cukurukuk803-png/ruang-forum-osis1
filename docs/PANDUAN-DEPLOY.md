# Panduan Deployment — Ruang Forum OSIS

Situs ini statis tanpa build. Folder yang dipublish adalah isi folder
`site/` (publish = "." pada `netlify.toml`).

## Deploy ke Netlify

### Cara 1: seret dan lepas (paling cepat)

1. Buka app.netlify.com/drop.
2. Seret folder `site/` (atau berkas zip-nya) ke halaman tersebut.
3. Netlify mem-published apa adanya. Tidak ada perintah build.

### Cara 2: lewat Git

| Pengaturan | Nilai |
|---|---|
| Build command | (kosong) |
| Publish directory | `site` |

### Setelah deploy, jalankan sekali di Supabase

1. Supabase > SQL Editor > jalankan `supabase/schema.sql`.
2. Supabase > SQL Editor > jalankan `supabase/content.sql`.
3. Supabase > Authentication > Users > Add user: buat akun pengurus,
   centang "Auto Confirm User".
4. Supabase > SQL Editor > jalankan `supabase/admin.sql` (ganti
   `GANTI_DENGAN_EMAIL_ADMIN` dengan email tadi).
5. Supabase > Authentication > Sign In / Providers: aktifkan
   "Allow anonymous sign-ins" dan provider "Email" (untuk admin).
   Aktifkan "Confirm email".
6. Supabase > Authentication > Rate Limits: naikkan batas sign-in anonim.
   WiFi sekolah memakai satu IP, jadi batas bawaan bisa cepat habis.
   landing page tidak membuat akun anonim, jadi yang memakai kuota ini
   hanya siswa yang benar-benar mendaftar.
7. Sangat disarankan: aktifkan CAPTCHA (Cloudflare Turnstile) dan MFA untuk
   akun admin.

## Aturan deploy per berkas

| Yang diubah | Perlu redeploy? |
|---|---|
| `assets/foto/berita/background` (foto, video) | Ya |
| `data/berita.json`, `data/agenda.json` | Ya (cache 5 menit) |
| `js/*.js`, `css/*.css` | Ya |
| Isi tabel `news_posts` / `events` di Supabase | Tidak |

## Header keamanan

`netlify.toml` sudah memuat CSP, HSTS, dan header lainnya untuk setiap rute.
Dua hal yang perlu diingat bila menambah rute baru:

1. Tambahkan rute baru ke daftar `[[headers]]` pada `netlify.toml`.
   Rute tanpa header tidak akan mendapat CSP.
2. Jangan memakai `/*` untuk CSP, karena `/fictur/*` memakai CSP-nya sendiri
   (iframe AI butuh inline script).

Daftar rute yang sudah dilindungi:

```
/  /index.html  /signin  /signup  /login  /poster-wajib  /home
/private  /ai  /posters  /profile  /admin  /berita  /berita/*
/kegiatan  /profil-osis  /forum
```

## Rute yang dilayani SPA

Semua rute dilayani `index.html` lewat rewrite, sehingga JavaScript router
menangani navigasi tanpa muat ulang halaman.

| Alamat | Isi | Akses |
|---|---|---|
| `/` | Landing page publik | semua |
| `/berita` | Daftar berita | semua |
| `/berita/<slug>` | Detail berita | semua |
| `/kegiatan` | Agenda kegiatan + galeri poster | semua |
| `/profil-osis` | Profil OSIS dan isi ruang | semua |
| `/forum` | Pratinjau ruang obrolan publik | semua |
| `/posters` | Galeri poster edukasi | semua |
| `/signin` (`/signup` sama) | Daftar dan masuk siswa | belum masuk |
| `/login` | Login pengurus (email dan sandi) | belum masuk |
| `/poster-wajib` | Poster wajib dilihat sampai habis | setelah masuk |
| `/home` | Obrolan publik | siswa |
| `/private` | Pesan privat | siswa |
| `/ai` | FicTur AI | siswa |
| `/profile` | Profil, suara, keluar | semua yang sudah masuk |
| `/admin` | Percakapan privat | pengurus |

## Aset yang belum ada

Berkas di `assets/` yang belum diunggah akan mengembalikan 404 (bukan
halaman SPA), supaya placeholder tidak ikut terunduh sebagai HTML.
Aturan ini ada di `netlify.toml`:

```toml
[[redirects]]
  from = "/assets/*"
  to = "/404.html"
  status = 404
```

## Diagnosa

- Tambahkan `?debug` pada alamat untuk melihat pesan kesalahan asli.
- Buka konsol browser. Galat CSP, font, atau gambar akan terlihat di sana.
- Font memakai berkas lokal di `assets/fonts`, karena CSP melarang font dari
  luar. Jangan menambahkan `fonts.googleapis.com` tanpa mengubah CSP.
