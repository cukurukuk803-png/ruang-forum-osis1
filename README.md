# Ruang Forum OSIS · Taman di tepi pantai

[Pratinjau HP](docs/preview/390.png) · [Desktop](docs/preview/1360.png) · [Sidebar terbuka](docs/preview/sidebar.png) · [Katalog 3D offline](art/Katalog.html) · [Panduan aset](docs/ASET-3D.md) · [Prompt Codex CLI](docs/PROMPT-CODEX.md) · [Riset](docs/RISET.md)

[Login HP](docs/preview/login-390.png) · [Login desktop](docs/preview/login-1360.png) · [Login admin](docs/preview/admin-mobile.png)

[Dashboard siswa](docs/preview/dashboard-390.png) · [Obrolan publik](docs/preview/chat-390.png) · [Kotak masuk admin](docs/preview/inbox-1366.png) · [Tampilan hemat](docs/preview/hemat-390.png)

![Beranda taman pantai](docs/preview/1360.png)

Unduh Katalog.html dan buka dengan browser WebGL2 untuk memeriksa 22 model dan mengekspor GLB satu per satu. Tidak perlu Blender. Berkas Blender utama untuk taman dan lentera logam ada di art/Taman.blend.


Aplikasi Node.js 22+ dan PostgreSQL untuk komunitas siswa SMP Kota Mataram.
Sumber aktif berada di root repositori. [Paket Android](site%20%281%29.zip) berisi aplikasi Node dengan index.html di root. [Catatan verifikasi dan pembuatan ZIP](docs/VERIFIKASI.md) mencakup prasyarat, perubahan rute, migrasi dan batas hasil uji. Konfigurasi Netlify, folder supabase dan panduan lama di docs hanya arsip. Jangan menjalankan SQL lama pada database baru.

## Deploy dari Android

1. Buka panel hosting dan buat aplikasi dari repositori GitHub ini setelah perubahan masuk ke cabang yang dipilih. Pilih Dockerfile di root, aktifkan deploy otomatis, dan gunakan satu replika. Panel harus mendukung Node.js atau Docker dan HTTPS. Hosting statis atau PHP saja tidak bisa menjalankan API ini.
2. Hubungkan database PostgreSQL kosong yang disediakan hosting. Di pengaturan rahasia aplikasi, isi DATABASE_URL dari koneksi PostgreSQL milik hosting, ADMIN_EMAIL dan ADMIN_PASSWORD yang kuat. Gunakan koneksi privat atau TLS terverifikasi. Jangan menaruh nilai di Git atau chat. Untuk runtime Node.js tanpa Docker, aktifkan NODE_ENV production dan pilih instalasi otomatis npm serta skrip start dari package.json.
3. Atur domain HTTPS dan port aplikasi sesuai PORT (default 3000). Tekan Deploy. Docker memasang dependensi dan server membuat tabel otomatis saat mulai. Pengulangan startup mempertahankan tabel yang ada dan menyinkronkan akun admin sesuai variabel. Aktifkan backup otomatis dari panel.
4. Periksa /login untuk admin, /signin untuk siswa dan /home untuk dashboard. Akses siswa terikat cookie perangkat. Setelah logout atau cookie hilang, nama dan kelas yang sama tidak membuka riwayat lama. Poster pengganti perlu URL HTTPS tepercaya yang stabil dan bisa diakses semua siswa.
5. Data historis Supabase tidak disalin oleh startup. Pemindahan riwayat memerlukan ekspor dan pemetaan pemilik sesi yang diverifikasi. Jangan menerbitkan data asli sebelum kebijakan akses, retensi dan persetujuan sekolah ditinjau.

## Pengembangan cloud

Tanpa DATABASE_URL, mode pengembangan memakai PostgreSQL lokal PGlite di .local-db yang diabaikan Git. Pengujian npm test memakai database memori sendiri dan tidak menyentuh database hosting. Server menyimpan sesi di database. Pembatasan percobaan login dan status mengetik berlaku per proses. Di balik proxy, pastikan alamat klien dibedakan oleh konfigurasi proxy tepercaya agar batas IP tidak terbagi seluruh sekolah.

Model Blender berada di art/Lantern.blend. Aset runtime ada di assets/asa*. Mode hemat data, WebGL yang gagal, dan reduced motion memakai render statis. Chat memperbarui pesan setiap dua detik saat halaman terlihat.
