# Ruang Forum OSIS

Platform komunitas siswa SMP Kota Mataram. Ruang cerita, kolaborasi, dan
pertumbuhan bagi OSIS dan seluruh siswa.

Situs statis tanpa build (HTML, CSS, JavaScript murni) dengan Supabase
sebagai backend dan Netlify sebagai host. Landing page adalah halaman
pertama dan bisa diakses publik tanpa masuk.

## Struktur

```
index.html            satu-satunya HTML; semua rute dilayani index.html (SPA)
netlify.toml          redirect /sb/* -> Supabase, fallback SPA, header keamanan
404.html              halaman untuk aset yang belum ada
robots.txt            melarang pengindeksan
css/style.css         token desain, komponen dasar, shell aplikasi, obrolan, poster
css/landing.css       landing page dan halaman publik
js/config.js          konfigurasi publik, pemetaan aset foto, navigasi
js/lib.js             klien Supabase, router, sesi, suara, komponen foto
js/motion.js          sistem gerak: reveal, hero entrance, parallax, scroll navbar
js/content.js         lapisan data berita dan agenda (Supabase + fallback JSON)
js/site.js            kerangka navbar, menu mobile, footer, komponen konten
js/landing.js         landing page
js/pages.js           halaman berita, kegiatan, profil OSIS, forum, poster
js/posters.js         penampil poster dan gerbang poster wajib
js/chat.js            obrolan publik dan privat
js/views.js           halaman sign in, login, profil, admin, shell aplikasi
js/main.js            peta rute
data/berita.json      cadangan data berita (dipakai kalau tabel Supabase belum ada)
data/agenda.json      cadangan data agenda kegiatan
assets/foto/          foto 1.jpg ... foto 8.jpg (kolase hero dan section cerita)
assets/berita/        berita 1.jpg, berita 2.jpg, ... (foto utama berita)
assets/background/    landing-background.mp4 (latar video hero, opsional)
assets/images/        logo.jpg, poster-1..8.jpg, favicon.svg
assets/audio/         efek suara aplikasi
assets/fonts/         DM Serif Display dan Inter (self-hosted, sesuai CSP)
docs/                 panduan aset, berita, dan deployment
supabase/schema.sql   skema database + RLS (JALANKAN DULU, menghapus data lama)
supabase/content.sql  tabel berita + agenda + fungsi public_feed (JALANKAN SETELAH schema.sql)
supabase/admin.sql    mendaftarkan admin
fictur/index.html     FicTur AI (agen AI), di-embed lewat iframe di /ai
```

## Rute

| Alamat | Isi | Akses |
|---|---|---|
| `/` | Landing page publik | semua |
| `/berita` | Daftar berita sekolah | semua |
| `/berita/<slug>` | Detail berita | semua |
| `/kegiatan` | Agenda kegiatan dan galeri poster | semua |
| `/profil-osis` | Profil OSIS dan isi ruang | semua |
| `/forum` | Forum diskusi publik | semua |
| `/posters` | Galeri poster edukasi | semua |
| `/signin` (`/signup` sama) | Daftar dan masuk siswa | belum masuk |
| `/login` | Login pengurus OSIS | belum masuk |
| `/poster-wajib` | Poster wajib dilihat sampai habis | setelah masuk |
| `/home` | Obrolan publik | siswa |
| `/private` | Pesan privat | siswa |
| `/ai` | FicTur AI | siswa |
| `/profile` | Profil, suara, keluar | semua yang sudah masuk |
| `/admin` | Percakapan privat | pengurus |

## Identitas visual

| Token | Nilai | Fungsi |
|---|---|---|
| `--brand` | `#2457E6` | CTA utama, navigasi aktif, aksen |
| `--navy` | `#14264B` | Headline, teks panjang, bidang kontras |
| `--yellow` | `#FFD84D` | Aksen ikonik, sorotan, bentuk grafis |
| `--white` | `#FFFFFF` | Permukaan baca |
| `--cream` | `#FFF9EC` | Latar editorial |
| `--ice` | `#F1F6FF` | Latar sekunder |

Tipografi: DM Serif Display untuk headline editorial, Inter untuk navigasi,
body, dan komponen aplikasi. Keduanya di-host sendiri di `assets/fonts`
karena Content-Security-Policy melarang font dari luar.

## Langkah setelah deploy

1. Supabase > SQL Editor: jalankan `supabase/schema.sql`.
2. Supabase > SQL Editor: jalankan `supabase/content.sql`.
3. Buat user pengurus di Authentication > Users (centang Auto Confirm User),
   lalu jalankan `supabase/admin.sql`.
4. Authentication > Providers: aktifkan Anonymous Sign-Ins dan Email.
   Aktifkan "Confirm email".
5. Authentication > Rate Limits: naikkan batas anonymous sign-in. WiFi sekolah
   satu IP, jadi batas bawaan cepat habis. Landing page tidak membuat akun
   anonim, sehingga kuota ini hanya dipakai siswa yang mendaftar.
6. Disarankan: aktifkan CAPTCHA (Cloudflare Turnstile) dan MFA untuk admin.
7. Untuk melihat detail error saat menelusuri, buka situs dengan `?debug`.

## Dokumentasi

- `docs/PANDUAN-ASET.md` cara memasang dan mengganti foto serta video.
- `docs/PANDUAN-BERITA.md` cara menambah dan menerbitkan berita.
- `docs/PANDUAN-DEPLOY.md` langkah deploy, rute, dan header keamanan.
- `assets/foto/README.md`, `assets/berita/README.md`,
  `assets/background/README.md` panduan cepat per folder.
