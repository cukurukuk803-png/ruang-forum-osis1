# Verifikasi Ruang Forum OSIS

Pembaruan 18 Desember 2026, berbasis main `800c654`. Semua 141 berkas sumber dalam unduhan Android cocok byte demi byte dengan checkout awal. Aplikasi berjalan melalui Express dan PostgreSQL. Pengujian memakai PGlite di memori, akun contoh serta data buatan. Tidak ada akses ke database produksi.

## Perubahan dan kontrak antarmuka

- **Beranda** mempertahankan tagline, CTA, laut, tujuh spesies bunga, rumput, matahari, kolase dan Gumpalan Cahaya. Tanjung dan buih memakai SVG lokal. Taman menunggu elemen terpasang sebelum mengamati visibilitas. Renderer hanya menggambar 44% bagian bawah. Gerak angin mengikuti waktu, resolusi menyesuaikan durasi frame dan efek berat dihentikan saat di luar layar atau tab tersembunyi. Bila 14 frame lambat terakumulasi di atas 76 ms, taman beralih ke WebP dan CSS. Perangkat tanpa WebGL2 tidak memuat modul Three.js untuk taman.
- **Login siswa dan admin** tetap memakai hutan musim gugur. Fase kayuhan berlanjut saat mengganti tab. Validasi, navigasi keyboard dan pembatasan login tetap aktif. Poster wajib menunggu gambar dimuat, gulir ke bawah dan sedikitnya empat detik per poster di tab terlihat. Timer untuk poster yang belum selesai dimulai lagi setelah tab aktif. Batas server lama tetap 25 detik secara keseluruhan. Server tidak membuktikan bahwa tiap poster benar-benar dibaca.
- **Navigasi** mempertahankan panel kanan pada lebar 900 piksel ke atas dan tab bawah serta tombol akun di layar kecil. Fokus keyboard, area sentuh, mode gerak terbatas dan area aman layar mendapat penyesuaian.
- **Obrolan** membedakan pesan sendiri, siswa lain, anonim dan admin. Ruang publik memperjelas bahwa pengunjung tanpa akun bisa membaca sorotan. Riwayat memakai pemisah tanggal, status kirim, coba lagi, pemberitahuan pesan baru, dan kolom tulis yang menyesuaikan tinggi layar. Draf disimpan dalam memori tab sampai logout atau pemuatan ulang. Tidak ada penyimpanan isi pesan di localStorage. Pengaturan suara tetap tersimpan di perangkat.
- **Admin** memakai daftar dan detail berdampingan pada desktop. Tombol kembali di HP memulihkan posisi daftar. Daftar memperbarui status balasan tanpa mematikan pembersihan rute. Dasbor memakai count-up, lima pengirim terakhir, statistik dan formulir terbit dengan label.
- **Dashboard siswa** memakai langit pagi, empat pintasan, balasan privat, agenda mendatang dan berita. Profil memakai aksen taman, umpan balik simpan dan kontrol suara.
- **Forum, agenda, profil OSIS dan berita** memakai tajuk alam, paragraf yang dapat dibaca, waktu WITA, pratinjau dan tombol perluas. Berita lama bisa dibuka langsung lewat slug meski tidak lagi di daftar 60 terbaru. Kegagalan API menampilkan kontrol coba lagi. Berkas data lama berisi contoh dan draf, tidak diterbitkan. Galeri mendukung zoom, fullscreen, Escape dan pengembalian fokus.
- **Server** menyajikan CSS dan skrip lokal dalam dua permintaan mengikuti urutan index.html. Modul 3D dan vendor tetap terpisah. Kueri dibatasi menurut sesi. Migrasi aditif menambah kunci kirim unik per pengirim untuk mencegah duplikasi saat mencoba ulang. Respons pesan tidak memuat kunci atau ID pengirim internal. Percakapan privat yang telah diberi label anonim tetap anonim setelah mode dimatikan. Pesan publik lama dan informasi yang sudah terbaca tidak bisa ditarik kembali. Migrasi hanya dapat mengenali status anonim yang masih aktif pada data lama.

## Reproduksi

Gunakan Node 22 atau lebih baru. Jalankan perintah berikut dari root dengan variabel produksi tidak terpasang. Tes server menyalakan proses sendiri di port 3791 dan tes browser di 3796. Gunakan port yang kosong.

```sh
npm ci
npm test
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/browser.mjs
npm start
```

Tes browser juga menerima `CHROME_BIN`, `CHROME_ARGS` dan direktori screenshot opsional `QA_DIR`. Pengujian dilakukan di Chromium headless 134 ARM64 dengan Playwright dalam Ubuntu PRoot Android. Chromium bawaan lebih baru gagal membuka halaman dalam PRoot. Sesi uji terisolasi, server lokal dan kredensial acak tidak termasuk dalam paket.

## Bukti dan batas hasil

- Tes aset mencocokkan 22 GLB dengan salinan dalam katalog. Tes API meliputi dua siswa, admin, profil, poster, status sesi, batas kirim, percobaan ulang, pembatasan lima kegagalan login, publikasi, baca, mengetik dan penolakan akses lintas siswa.
- Tes browser meliputi login, tab, delapan poster, zoom, fullscreen, anonim, pesan gagal lalu coba lagi, masukan sebagai teks, draf, riwayat, refresh, profil, logout, balasan admin, publikasi agenda dan sesi habis. Pengujian tambahan memeriksa posisi gulir dan tombol pesan baru dengan riwayat sintetis.
- Pemeriksaan tata letak menggunakan 320, 360, 390, 768, 899, 900, 1024, 1366, 1920 piksel dan lanskap 667 × 320. Tinggi 380 piksel mensimulasikan ruang tersisa ketika mengetik. Ini bukan uji keyboard Android fisik. Periksa ulang dengan keyboard perangkat dan pembesaran teks pengguna.
- Pemeriksaan axe-core terbatas pada 12 tampilan untuk kontras, label, nama kontrol, gambar, target dan beberapa aturan ARIA. Tidak ada pelanggaran terdeteksi dalam subset itu. Belum ada pemeriksaan penuh WCAG atau uji pembaca layar fisik.
- Tiga audit akhir Lighthouse 12.4.0 mobile menggunakan throttling simulasi yang sama melalui localhost. Median Performance **85**. Karena renderer bawaan melaporkan risiko kinerja WebGL, audit ini mengukur jalur ringan otomatis. Audit pendukung render-blocking-resources tidak menghasilkan data pada putaran kedua. Semua metrik berbobot terukur. Audit eksplorasi sebelumnya memiliki variasi beban besar dan beberapa gagal merekam layar.

| Putaran | Performance | FCP | LCP | Speed Index | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 85 | 1,0 dtk | 3,1 dtk | 2,3 dtk | 350 ms | 0 |
| 2 | 91 | 1,1 dtk | 3,2 dtk | 2,9 dtk | 130 ms | 0 |
| 3 | 83 | 1,0 dtk | 3,1 dtk | 3,2 dtk | 410 ms | 0 |

WebGL2 berhasil dirender dengan Mesa llvmpipe melalui Vulkan pada CPU. Sebelum pengaman frame lambat ditambahkan, rerata antar-frame taman 611,9 ms (1,63 FPS) dan gulir desktop 1.746,9 ms (0,57 FPS). Pengujian ulang mengonfirmasi perpindahan otomatis ke tampilan ringan dan penghentian kanvas saat gerak dikurangi. Saat simulasi mengetik, rata-rata antar-frame 19,05 ms (sekitar 52,5 FPS), persentil ke-95 sebesar 33,3 ms. Sampel singkat ini tidak memverifikasi 60 FPS pada GPU HP kelas menengah. Penyedia AI, kualitas audio fisik, koneksi produksi dan deploy tidak diuji.

## Paket Android

Jalankan `python3 scripts/package-site.py` setelah menambahkan berkas baru ke indeks Git. Skrip menyusun ulang `site (1).zip`, membandingkan isi dengan berkas kerja, lalu mengganti ZIP lama. Arsip memuat program Node, aset, panduan, katalog dan tes. Jangan menimpa source aktif dengan ZIP terdahulu. Paket memerlukan server Node dan konfigurasi PostgreSQL untuk produksi.

## Langit dan ruang baca

- Mode standar tes browser menyalakan pengurangan gerakan. Dengan QA_WEBGL=1, tes juga mengaktifkan gerakan di obrolan publik, menunggu kanvas Three.js muncul, lalu memastikan kanvas dilepas saat pengurangan gerakan diaktifkan kembali. Jalankan varian ini pada browser yang mendukung WebGL 2 dan tidak menggunakan penghemat data.
- Model camar berasal dari assets/sky/gull.glb. Kedua kelompok sayap mengikuti sumbu X lokal. Awan dan bukit menggunakan hasil render transparan Blender agar tidak membutuhkan konteks WebGL tambahan. Jika model gagal dimuat, versi WebP tetap terlihat.
- Sumber tersedia di art/Langit.blend dan art/sky.py. Situs dan paket Android sudah memuat semua hasil ekspor. Blender hanya diperlukan untuk membuat ulang aset.
- Pada poster, periksa tombol 2× dan ketuk bagian gambar untuk memperbesar. Setelah kembali ke 1×, kontrol lanjut pada poster wajib tetap mengikuti waktu baca dan posisi gulir.

## Pemandangan desa, kota dan laut

Model dibuat di Blender lewat art/worlds.py dan disimpan di art/Dunia.blend. Versi web memakai render WebP transparan dari model yang sama. Aset GLB tersedia untuk pengembangan berikutnya. Camar di chat publik tetap memakai Three.js di perangkat yang mendukungnya.

- Dashboard siswa dan agenda memakai desa. Berita dan dashboard admin memakai kota.
- Ketuk area air di galeri poster atau pesan privat untuk membuat gelembung. Hindari interaksi dekoratif pada teks, tombol dan area mengetik.
- Filter topik hanya ada pada galeri. Alur poster wajib tetap memuat delapan poster tanpa filter.
- Periksa juga tampilan saat pengurangan gerakan diaktifkan. Indikator progres artikel mengikuti dukungan CSS scroll timeline pada peramban.
