# Latar Video Hero — Ruang Forum OSIS

Folder ini menyimpan video latar untuk bagian hero pada landing page.

## Berkas yang dipakai

```
landing-background.mp4
```

Video dipakai sebagai lapisan atmosfer di belakang kolase foto pada area
kanan hero. Video tidak pernah berada di atas headline, tombol, atau kolase,
sehingga keterbacaan teks tetap terjaga.

## Aturan teknis

- Rasio 16:9 (1920x1080 atau 1280x720) sudah cocok.
- Durasi 10 sampai 20 detik, lalu mengulang (loop).
- Ukuran berkas sebaiknya di bawah 3 MB agar halaman tetap ringan di HP.
- Format MP4 dengan H.264 dan audio bisu (tanpa suara) adalah yang paling aman
  untuk semua peramban.
- Letakkan berkas dengan nama persis `landing-background.mp4` di folder ini.

## Kalau video belum ada atau gagal dimuat

Halaman tetap berfungsi penuh. Latar video memakai `object-fit: cover` di atas
bidang navy, jadi bila berkasnya tidak ditemukan, yang tampil adalah bidang
navy dengan aksen kuning pada kolase foto. Tidak ada tombol putar, tidak ada
kontrol, dan tidak ada pesan error.

## Reduced motion

Bila pengguna mengaktifkan pengurangan gerakan di sistem operasi, autoplay
dimatikan dan video disembunyikan. Kolase foto tetap tampil utuh.

## Memakai video di berkas berbeda

Ubah satu baris pada `js/config.js`:

```js
background:{video:'/assets/background/landing-background.mp4',poster:''},
```

Awalnya video dipasang ke dalam `collage__bed` pada `js/landing.js`, dengan
`object-position` yang bisa diatur per perangkat:

- Desktop: `object-position:50% 46%`
- HP: `object-position:50% 38%` (pemotongan disengaja agar bagian penting
  tetap terlihat di layar potret)
