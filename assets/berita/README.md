# Foto Berita — Ruang Forum OSIS

Folder ini menyimpan foto utama berita. Namanya mengikuti pola sederhana:

```
berita 1.jpg
berita 2.jpg
berita 3.jpg
...
```

## Aturan

- Nomor berkas menentukan urutan tampil: `berita 1.jpg` dipakai untuk berita
  pertama yang featured, `berita 2.jpg` untuk berita kedua, dan seterusnya.
- Rasio yang disarankan: 16:9 (landscape). Semua slot berita memakai
  `object-fit: cover`, jadi foto 4:3 atau potret tetap tampil, hanya bagian
  tepinya yang terpotong.
- Letakkan wajah atau subjek utama di tengah atas foto supaya tidak terpotong
  saat dipotong pada layar kecil.
- Ukuran berkas yang ideal: 1600 piksel lebar, kualitas 80 sampai 85 persen,
  maksimal sekitar 250 KB.
- Jangan memakai gambar kosong atau berkas rusak. Kalau sebuah berita belum
  punya foto, biarkan berkasnya tidak ada: situs menampilkan bingkai cadangan
  berdesain, bukan gambar rusak.

## Mengubah gambar berita

Nama berkas pada data berita (`data/berita.json` atau kolom `image` di tabel
`news_posts`) memakai URL dengan spasi yang sudah di-encode:

```
/assets/berita/berita%201.jpg
```

Mengganti foto cukup dengan menimpa berkas `berita 1.jpg` di folder ini.
Tidak perlu mengubah kode, CSS, atau data berita.
