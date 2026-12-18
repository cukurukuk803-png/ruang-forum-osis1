# Instruksi kerja Codex CLI — Ruang Forum OSIS

Bertindak sebagai engineer frontend, desainer interaksi dan penguji. Analisis proyek yang ada, lalu langsung implementasikan, uji, perbaiki dan verifikasi seluruh alur. Laporan audit saja belum menyelesaikan tugas. Pemilik bekerja di HP Android tanpa Blender. Jalankan sendiri instalasi, startup, pengujian dan pembuatan artefak. Gunakan bahasa Indonesia untuk laporan.

Repo sumber https://github.com/cukurukuk803-png/ruang-forum-osis1. Pakai checkout yang tersedia. Periksa status Git, branch, remote, instruksi AGENTS.md jika ada, README.md, docs/ASET-3D.md, docs/RISET.md, docs/preview dan video di references. Pertahankan pekerjaan pengguna. Baca sumber aktif di root, jangan mengekstrak ZIP versi lama di atasnya. Periksa implementasi aktual jika dokumentasi lama bertentangan dengan arahan di bawah.

## 1. Audit dan perbaiki langsung

- Petakan rute dari js/main.js, js/lib.js dan js/site.js, termasuk detail berita, halaman kosong, 404, tombol kembali, login, gerbang poster, peran siswa dan admin. Telusuri CSS dan JavaScript yang dipakai bersama sebelum mengubah komponen.
- Jalankan Node.js 22+, npm ci, npm test dan npm start. Gunakan database PGlite lokal untuk pengujian dengan data sintetis yang terisolasi dari produksi. Buat sesi uji siswa, siswa kedua dan admin. Jika port sudah digunakan, periksa layanan yang ada terlebih dahulu.
- Ambil tangkapan layar awal dan rekam masalah yang bisa direproduksi. Prioritaskan alur yang rusak, privasi dan keterbacaan, lalu konsistensi, performa dan detail visual. Perbaiki juga bagian yang berfungsi tetapi sulit dipahami, lambat atau terlihat belum selesai. Periksa kembali setiap perubahan sebelum menutup tugas.
- Pertahankan HTML, CSS, JavaScript vanilla, router SPA, Express, PostgreSQL dan migrasi otomatis. Jangan mengganti stack atau mendesain ulang identitas utama. Jangan mengedit fictur/index.html. Perbaikan tampilan FicTur hanya pada pembungkus /ai.

## 2. Satu tema alam, suasana berbeda per ruang

Ruang Forum OSIS adalah tempat siswa SMP Kota Mataram berbagi cerita dan merasa didengar. Hindari simbol akademik formal, tampilan dashboard korporat, gambar AI, dekorasi berlebihan dan halaman tambahan yang tidak membantu pengguna. Pertahankan cream #FFF9EC dan #FDF0D5, navy #14264B, biru #2457E6, kuning #FFD84D, DM Serif Display untuk judul dan Inter untuk isi. Gunakan token bersama untuk warna, jarak, radius, fokus, bayangan dan durasi transisi.

- Beranda / tetap taman bunga tepi pantai. Pertahankan tagline “Merayakan kisah, merawat asa.”, CTA Mulai bercerita dan Baca forum, ruang kosong menuju garis pantai, matahari, awan, angin, laut, bunga, kolase foto asli dan Gumpalan Cahaya di bagian cerita. Tanpa lentera dan tombol putar di tema bunga. Simpan semua model di katalog.
- /signin dan /login tetap berupa form kaca di hutan musim gugur dengan pepohonan, daun jatuh dan pesepeda. Pertahankan dua tab, arah transisi, validasi nama dan kelas, mode anonim, serta lockout admin lima kegagalan. Hindari latar yang terulang dari awal saat beralih tab.
- Desktop mulai 900 px memakai sidebar yang menempel di kanan dan membuka ke kiri. Di bawah 900 px gunakan navbar kaca mengambang di bawah dengan indikator aktif dan akses akun terpisah. Jaga navigasi kembali, akses ke dashboard, fokus keyboard, dan safe area Android. Jangan mengembalikan navbar atas atau sidebar kiri.
- Terapkan tema langit pagi ke /home dengan cahaya lembut dan awan tipis pada header. Pertahankan sapaan, agenda terdekat, berita terbaru, empat pintasan dan indikator balasan privat. Admin tetap mendapat count-up, lima pengirim terbaru, statistik dan pengelolaan konten. Pastikan angka nol, nama panjang dan data kosong tertata jelas.
- Bawa warna langit dan laut ke /forum dan /chat. Pakai suasana senja hangat yang lebih hening untuk /private dan /admin. Gunakan latar polos berkontras jelas di belakang pesan. Letakkan ilustrasi hanya di area yang tidak bersaing dengan teks.
- Gunakan aksen taman di /kegiatan, /profil-osis, /profile, /posters dan /poster-wajib. Rapikan /berita dan /berita/:slug seperti bacaan editorial. Pisahkan paragraf, tampilkan waktu baca, beri pratinjau ringkas dan kontrol Baca selengkapnya/Ringkas yang tidak membuang isi. Jaga tombol galeri, zoom, fullscreen, scroll dan durasi wajib setiap poster.
- Perbarui semua status memuat, kosong, gagal, offline, berhasil, terpilih dan nonaktif. Gunakan bahasa yang empatik, ringkas dan jelas. Hindari data berita dan agenda fiktif pada konten publik.

## 3. Prioritas utama — chat dan percakapan admin

Kerjakan js/chat.js, js/views.js, js/pages.js, js/site.js dan CSS terkait. Bedakan pesan sendiri, teman, anonim dan admin dengan posisi, nama peran dan bentuk gelembung. Tampilkan waktu, pemisah hari dan indikator mengetik yang tidak menggeser percakapan. Bedakan dengan jelas siapa yang bisa membaca ruang publik dan privat.

- Uji pesan pendek, beberapa paragraf, emoji, URL tanpa spasi dan teks sepanjang batas aplikasi. Render pesan sebagai teks aman. Pertahankan suara tap, kirim, masuk, error, logout dan preferensi suara.
- Buat kolom pesan bertambah tinggi hingga batas nyaman. Tombol Kirim harus tetap bisa diketuk saat keyboard Android tampil atau menutup. Jangan hilangkan draf saat kirim gagal. Berikan status pengiriman, opsi coba lagi, dan cegah duplikasi.
- Scroll otomatis hanya saat dekat pesan terbaru atau pengguna mengirim. Saat membaca riwayat, jaga posisi dan tawarkan tombol Pesan baru. Pastikan pembaruan berkala tidak mengulang animasi atau suara untuk pesan lama. Uji koneksi terputus, pemulihan, berpindah tab dan membuka tutup rute berkali-kali.
- Admin dapat memilih percakapan, melihat status perlu dibalas dan kembali ke daftar dengan posisi tetap. Desktop memakai daftar dan detail, HP satu panel per langkah. Verifikasi siswa kedua tidak bisa mengakses pesan, identitas anonim, indikator mengetik atau status baca siswa pertama. Jangan mengurangi perlindungan server untuk mempermudah UI.

## 4. Perhalus animasi tanpa mengubah inti

Periksa js/motion.js, js/landing.js, js/garden.js, js/ocean.js, js/lantern.js, js/autumn.js serta CSS. Gunakan GSAP, ScrollTrigger, SplitText, Three.js dan View Transitions yang sudah tersedia. Pelajari contoh video, pilih efek yang membantu orientasi, urutan baca atau respons sentuhan.

- Hilangkan lompatan layout, kedipan antar-rute, perubahan posisi tombol dan animasi berulang yang mengganggu. Gunakan easing lembut, stagger singkat, masking untuk reveal, transform dan opacity. Jadikan 120–200 ms titik awal respons tombol dan 220–360 ms untuk panel. Jangan menunda navigasi atau pengiriman pesan demi efek.
- Sesuaikan gerak awan, dedaunan, bunga dan ombak dengan waktu aktual agar stabil di berbagai refresh rate. Hindari animasi besar saat membaca, mengetik, atau menunggu balasan. Jangan menambah canvas berat ke setiap rute.
- Gunakan assets/garden/catalog.json, model GLB yang tersedia, WebP dan SVG. Blender tidak diperlukan di terminal. Pertahankan fallback hemat data, WebGL gagal dan perangkat lemah. Sesuaikan DPR dan beban render berdasarkan pengukuran. Hentikan animasi di luar layar dan tab tersembunyi. Bersihkan GSAP, ScrollTrigger, listener, observer, timer, RAF, geometri, material dan renderer saat berganti rute.
- Hormati prefers-reduced-motion sejak awal dan ketika pengaturan berubah. Gunakan hover hanya pada pointer presisi. Pastikan navigasi keyboard, label pembaca layar, fokus terlihat, target sentuh minimal 44 px, kontras teks normal minimal 4,5 banding 1 dan pembesaran teks tetap berfungsi.

## 5. Bukti selesai

1. Uji browser pada lebar 320, 360, 390, 768, 899, 900, 1024, 1366 dan 1920 px, termasuk layar pendek, rotasi dan keyboard virtual bila tersedia. Periksa elemen terpotong, overflow mendatar, fokus modal, tombol tertutup, dan kontras. Bedakan simulasi dari uji perangkat fisik.
2. Verifikasi login siswa, delapan poster, dashboard, chat publik, anonim, privat, balasan admin, badge, berita, agenda, poster, AI, profil, logout dan login admin. Uji pula tautan langsung, refresh, back/forward, sesi kedaluwarsa dan akses tanpa izin. Tambahkan tes regresi yang bisa diulang untuk bug yang diperbaiki.
3. Jalankan npm test, tes browser dan pemeriksaan perubahan Git. Ukur Lighthouse mobile minimal tiga kali dalam kondisi sebanding, target median di atas 80. Periksa frame time saat interaksi WebGL, scroll dan mengetik. Targetkan 60 fps pada HP menengah. Jangan mematikan fitur untuk mengejar skor. Jika alat tidak tersedia, laporkan keterbatasan dan gunakan pemeriksaan alternatif yang relevan.
4. Perbarui docs/preview dan dokumentasi untuk Codex berikutnya. Gunakan data uji tanpa identitas siswa asli. Jangan unggah kredensial, isi chat privat, file .env, database lokal atau node_modules. Jangan menyentuh data produksi atau mengubah visibilitas repo.
5. Simpan perubahan yang sudah diverifikasi ke Git. Jika akses tulis tersedia, kirim ke repo yang benar sesuai izin pengguna, tanpa force-push, dan cocokkan SHA remote. Laporkan perubahan per rute, bukti sebelum/sesudah, tes lulus/gagal/belum dijalankan, metrik terukur, commit serta pekerjaan yang masih terblokir. Jangan menyatakan deploy produksi selesai tanpa bukti.
