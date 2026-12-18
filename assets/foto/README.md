# Foto Kolase dan Cerita — Ruang Forum OSIS

Folder ini menyimpan foto yang dipakai di kolase hero (landing page) dan
section Cerita dan Kolaborasi.

Nama berkas harus persis seperti tertulis di bawah (memakai spasi), karena
dipetakan lewat `js/config.js` pada bagian `A.photos`.

## Pemetaan slot hero (kolase)

| Berkas | Slot | Letak di layar | Rasio disarankan | Focal point | Dipakai di |
|---|---|---|---|---|---|
| `foto 1.jpg` | A - foto utama | kanan atas, kartu terbesar | 3:2 landscape | 50% 45% | Kolase hero |
| `foto 2.jpg` | B - landscape kecil | kiri atas | 5:3 landscape | 50% 40% | Kolase hero |
| `foto 3.jpg` | C - potret | kiri bawah | 3:4 potret | 50% 35% | Kolase hero |
| `foto 4.jpg` | D - landscape | bawah tengah | 5:3 landscape | 50% 50% | Kolase hero |
| `foto 5.jpg` | E - potret kecil | kanan bawah | 3:4 potret | 50% 50% | Kolase hero |
| `foto 6.jpg` | F - penjaga ritme | sudut bawah, opsional | 3:2 landscape | 50% 50% | Kolase hero |
| `foto 7.jpg` | Story 1 | section Cerita dan Kolaborasi | 4:5 potret | 50% 40% | Section cerita |
| `foto 8.jpg` | Story 2 | section Cerita dan Kolaborasi | 16:9 landscape | 50% 50% | Halaman Profil OSIS |

## Aturan penting

- Rasio tidak wajib persis. Semua slot memakai `object-fit: cover`, jadi foto
  boleh lebih lebar atau lebih tinggi dari rasio yang disarankan.
- Focal point menentukan bagian foto yang tetap terlihat saat dipotong.
  Bawaan 50% 50% atau tengah. Untuk foto dengan wajah di bagian atas,
  gunakan 50% 30%.
- Ukuran berkas yang ideal: 1600 sampai 2000 piksel pada sisi terpanjang,
  kualitas 80 sampai 85 persen. Hindari lebih dari 300 KB per foto agar
  halaman tetap ringan di HP Android.
- Format JPG sudah cukup. WEBP juga bisa: cukup ubah nama berkas pada
  `js/config.js`.
- Slot F bersifat opsional. Jika komposisi final memakai lima gambar, slot F
  tidak dipaksa tampil hanya karena berkasnya ada.

## Cara mengganti foto tanpa menyentuh kode

1. Letakkan berkas foto Anda di folder ini dengan nama yang sesuai,
   misalnya `foto 1.jpg`.
2. Pastikan `js/config.js` masih memakai nama itu. Nama berkas pada
   `A.photos.hero` dan `A.photos.story` harus sama persis dengan nama berkas
   di folder. Jika Anda memakai nama lain, ubah satu baris di `js/config.js`.
3. Deploy ulang. Slot foto langsung terisi.

## Kalau foto belum ada

Slot tidak akan rusak. Setiap slot menampilkan fallback lokal berwarna brand
(krem, biru muda, atau navy) dengan tekstur diagonal dan bentuk bulat kuning.
Bukan gambar rusak, bukan emoji, dan bukan gambar dari luar. Begitu foto asli
diunggah, fallback itu tergantikan otomatis tanpa mengubah kode.
