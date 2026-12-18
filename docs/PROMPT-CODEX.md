# Brief lanjutan untuk Codex CLI

Lanjutkan pengembangan website resmi Ruang Forum OSIS, ruang cerita, curhat dan forum siswa SMP Kota Mataram. Pemilik bekerja lewat Android, tanpa Blender di terminal. Kerjakan instalasi, migrasi, build dan tes secara otomatis. Gunakan aset jadi di assets/garden, assets/asa*.glb dan katalog offline art/Katalog.html. Baca README.md, docs/ASET-3D.md dan docs/RISET.md. Ini adalah rangkuman permintaan pemilik untuk melanjutkan pekerjaan.

## Arah desain

- Pertahankan tagline MERAYAKAN KISAH, MERAWAT ASA dan foto asli A.photos.hero serta A.photos.story. Gunakan cream #FFF9EC, cream-200 #FDF0D5, navy #14264B, brand #2457E6 dan yellow #FFD84D. Pertahankan token radius, easing, bayangan, ice sebagai aksen, DM Serif Display normal dan italic pada judul serta Inter pada isi.
- Ciptakan taman bunga di pantai dengan kesan harum, hangat, tenang, langit cerah, matahari, cahaya yang berkilau dan ombak pelan. Modelkan objek dengan Blender. Hindari gambar AI, simbol sekolah formal, metafora nilai, buku, kelas, tampilan SaaS, kaca generik, dan halaman promosi berulang.
- Sediakan file terpisah untuk tangkai, daun, kelopak, rumput, tanah, pasir, laut, buih, matahari, awan dan langit. Variasikan bentuk bunga. Angin membengkokkan tanaman dari pangkal. Shader air menampilkan perubahan ombak, kilau dan garis pasang.
- Tema bunga tidak menampilkan lentera atau kontrol putar. Simpan model lentera di katalog. Jalankan animasi lingkungan otomatis, hormati reduced motion, dan beri ruang lapang antara kedua tombol dan garis pantai.
- Gumpalan Cahaya merupakan bentuk organik lilin krem dengan inti kuning. Pada scroll, mulai dari skala 0,7 dan cahaya redup, besarkan sampai 1 pada 30%, buka bentuk dan perlahan geser sampai 70%, lalu mengecil dan memudar. Versi mini dipakai saat login.
- GSAP ScrollTrigger mengatur scroll, pinning dan parallax pada cerita. SplitText untuk reveal judul. Dukungan sentuhan, fokus keyboard, hover, transisi antarhalaman, gerakan tombol dan reduced motion. Bagi teks panjang menjadi bagian pendek, beri pilihan membaca selengkapnya. Mobile, tablet dan PC sama penting. Target Lighthouse mobile di atas 80. Periksa performa GPU nyata setelah interaksi.
- Pertahankan satu SPA vanilla dan router, suara tap, kirim, masuk, error, logout, delapan poster wajib, mode anonim, NAME_RE dan CLS_RE. Jangan mengubah fictur/index.html. Tab siswa /signin dan admin /login tetap terpisah. Pertahankan animasi dua arah, fokus dan pesan error.
- /home menampilkan sapaan, agenda terdekat, berita, empat pintasan dan badge privat untuk siswa. Admin melihat count-up percakapan, lima pengirim terbaru, statistik dan pengelolaan poster, berita, agenda. Chat publik di /chat.
- Backend Express mengganti Supabase dengan PostgreSQL, sesi aman, otorisasi per percakapan, profil tanpa password dan lockout admin lima kegagalan. Jangan menebak kredensial produksi, mempublikasikan database atau menyalin riwayat privat sebelum memverifikasi identitas. Server membuat tabel saat start. Koneksi hosting nyata masih harus dikonfirmasi.
- Simpan source, aset, prompt, hasil riset, media referensi dan dokumentasi di GitHub. Verifikasi ulang pengujian browser dan privasi sebelum deploy. Jangan sertakan nilai rahasia atau data percakapan.

## Navigasi responsif

Mulai 900 px gunakan sidebar yang menempel di tepi kanan dan bisa diperluas lewat tombol logo. Di bawah 900 px gunakan navbar kaca mengambang di bawah layar dengan label pada tab aktif dan akses akun terpisah. Pertahankan perilaku ini di halaman publik dan aplikasi. Referensi gerakan ada di references/ssstik.io_1797578816912.mp4 dan references/ssstik.io_1797578875995.mp4.

## Login musim gugur

Pertahankan form kaca di tengah pada HP dan desktop dengan adegan SVG pepohonan jingga, daun jatuh, dan pesepeda. Pada layar sempit jalurnya berada di bawah form. Gunakan offset dan delay pada input, easing saat tinggi kartu berubah, masking saat tab berganti, dan gerak berlapis di latar. Hormati reduced motion. Lihat references/ssstik.io_1797579582343.mp4 dan references/ssstik.io_1797579945521.mp4.
