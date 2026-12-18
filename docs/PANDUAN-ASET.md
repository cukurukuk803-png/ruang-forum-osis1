# Panduan Mengganti Aset Foto — Ruang Forum OSIS

Semua foto diletakkan di folder `assets/` pada akar situs. Pada project ini
folder akar itulah yang dipublish Netlify, jadi `public/assets/...` dari BRIEF
berada di `assets/...`.

## Peta folder

```
assets/
├── foto/        foto 1.jpg ... foto 8.jpg   (kolase hero + section cerita)
├── berita/      berita 1.jpg, berita 2.jpg ...  (foto utama berita)
├── background/  landing-background.mp4        (latar video hero)
├── images/      logo.jpg, poster-1..8.jpg, favicon.svg
├── audio/       efek suara aplikasi
└── fonts/       DM Serif Display + Inter (self-hosted)
```

## 1. Foto kolase hero

| Berkas | Slot di kolase | Bagian situs | Rasio | Focal point |
|---|---|---|---|---|
| `foto 1.jpg` | A, foto utama, kanan atas | Landing page, kolase | 3:2 | 50% 45% |
| `foto 2.jpg` | B, landscape kecil, kiri atas | Landing page, kolase | 5:3 | 50% 40% |
| `foto 3.jpg` | C, potret, kiri bawah | Landing page, kolase | 3:4 | 50% 35% |
| `foto 4.jpg` | D, landscape, bawah tengah | Landing page, kolase | 5:3 | 50% 50% |
| `foto 5.jpg` | E, potret kecil, kanan bawah | Landing page, kolase | 3:4 | 50% 50% |
| `foto 6.jpg` | F, penjaga ritme (opsional) | Landing page, kolase | 3:2 | 50% 50% |
| `foto 7.jpg` | Foto utama cerita | Landing page, section Cerita | 4:5 | 50% 40% |
| `foto 8.jpg` | Foto pendamping cerita | Halaman Profil OSIS | 16:9 | 50% 50% |

Rasio hanya saran. Semua slot memakai `object-fit: cover` sehingga foto dengan
rasi berbeda tetap terisi penuh dan tidak terdistorsi.

## 2. Foto berita

| Berkas | Pemakaian |
|---|---|
| `berita 1.jpg` | Foto utama berita featured (landing page + daftar berita) |
| `berita 2.jpg` | Foto berita kedua |
| `berita 3.jpg` | Foto berita ketiga |
| `berita 4.jpg` | Foto berita keempat, dan seterusnya |

Urutan foto mengikuti urutan berita pada data, bukan nomor berkas secara
paksa. Berita tanpa foto tetap tampil dengan bingkai cadangan berdesain.

## 3. Video latar hero

Letakkan `landing-background.mp4` (16:9, bisu, di bawah 3 MB) di
`assets/background/`. Video hanya muncul di lapisan belakang kolase foto
area kanan hero, memakai `object-fit: cover`, autoplay, muted, loop, dan
playsInline. Tidak ada tombol putar. Bila berkas tidak ada, bidang navy
menjadilah latar dan halaman tetap utuh.

## 4. Mengganti nama berkas

Semua pemetaan ada di satu berkas: `js/config.js`.

```js
photos:{
  hero:[
    {key:'a',file:'foto 1.jpg',role:'...',ratio:'3/2',tone:'cream',focal:'50% 45%',alt:'...'},
    ...
  ],
  story:[...]
}
```

Mengubah `file` di satu tempat langsung berlaku untuk seluruh situs.
Nama berkas dengan spasi otomatis di-encode, sehingga `foto 1.jpg` dimuat
dengan benar tanpa masalah encoding.

## 5. Fallback saat foto belum ada

Setiap slot foto punya latar fallback lokal:

- bidang krem, biru muda, navy, atau kuning lembut,
- tekstur diagonal tipis,
- satu bentuk bulat kuning atau biru.

Fallback menjaga ukuran slot sehingga tidak ada pergeseran tata letak (CLS),
tidak menampilkan gambar rusak, dan tidak memuat gambar dari luar. Begitu
berkas asli tersedia, gambar langsung menutupi fallback itu.

## 6. Format dan ukuran yang disarankan

| Jenis | Ukuran | Kualitas | Format |
|---|---|---|---|
| Foto kolase | 1600-2000 px sisi terpanjang | 80-85% | JPG |
| Foto berita | 1600 px lebar | 80-85% | JPG |
| Video latar | 1280x720 atau 1920x1080 | di bawah 3 MB | MP4 (H.264, bisu) |

## 7. Tidak perlu menyentuh CSS

Ukuran, radius, posisi, dan focal point foto diatur lewat kelas pada
`css/landing.css` (`.collage__grid`, `.slot-a` sampai `.slot-f`, `.ph`).
Mengganti berkas foto tidak mengubah CSS sama sekali.
