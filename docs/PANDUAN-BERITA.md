# Panduan Menambah dan Menerbitkan Berita — Ruang Forum OSIS

Data berita terpisah dari komponen tampilan. Menambah berita tidak
perlu mengubah file CSS, HTML, atau JS.

## Dua sumber data

Situs mencoba sumber ini berurutan:

1. Tabel Supabase `news_posts` (disarankan).
2. Berkas statis `data/berita.json` (cadangan, dipakai kalau tabel belum dibuat).

Kalau tabel `news_posts` sudah ada di Supabase, tabel itu yang dipakai.
Kalau belum, situs otomatis memakai berkas JSON.

## Cara A: lewat Supabase (disarankan)

1. Buka Supabase > SQL Editor, jalankan `supabase/content.sql` satu kali.
2. Buka Supabase > Table Editor > `news_posts`.
3. Isi satu baris:

| Kolom | Isi | Contoh |
|---|---|---|
| `slug` | URL unik, huruf kecil tanpa spasi | `lomba-literasi-2026` |
| `title` | Judul berita | `Lomba Literasi Ruang Forum OSIS Dibuka` |
| `excerpt` | Satu atau dua kalimat ringkasan | `Pendaftaran dibuka sampai ...` |
| `body` | Isi berita, satu paragraf per baris | lihat catatan format di bawah |
| `image` | Path aset foto | `/assets/berita/berita%201.jpg` |
| `category` | Kategori | `Kegiatan` |
| `published_at` | Tanggal terbit | `2026-03-14` |
| `status` | `draft` atau `published` | `published` |

4. Terbitkan baris itu. Contoh perintah SQL:

```sql
update news_posts
   set status = 'published',
       published_at = coalesce(published_at, now())
 where slug = 'lomba-literasi-2026';
```

5. Setelah deploy ulang (atau tanpa deploy bila front-end statis sudah
   memakai data live), berita langsung tampil di landing page, di
   `/berita`, dan di `/berita/<slug>`.

## Cara B: lewat berkas JSON (tanpa database)

1. Buka `data/berita.json`.
2. Tambahkan objek baru di dalam `items`:

```json
{
  "id": "berita-4",
  "status": "published",
  "title": "Judul berita keempat",
  "excerpt": "Ringkasan singkat berita keempat.",
  "image": "/assets/berita/berita%204.jpg",
  "publishedAt": "2026-03-20",
  "category": "Pengumuman",
  "slug": "judul-berita-keempat",
  "body": [
    "Paragraf pertama berita.",
    "## Subjudul",
    "- Poin pertama",
    "- Poin kedua",
    "> Kutipan singkat."
  ]
}
```

3. Simpan, lalu deploy ulang. Browser mengambil ulang berkas `data/berita.json`
   dengan cache pendek (5 menit), jadi perubahan tampil tanpa build.

## Status draf dan terbit

- `status: "draft"` berarti naskah persiapan. Naskah draf tidak pernah
  ditampilkan sebagai berita sungguhan. Naskah draf hanya terlihat di
  halaman `/berita` pada bagian "Naskah Persiapan" dengan label Draf.
- `status: "published"` berarti berita sungguhan. Berita ini tampil di
  landing page dengan foto, kategori, dan tanggalnya.
- `publishedAt: null` berarti tanggal belum ditentukan. Tanggal tidak pernah
  dikarang secara otomatis.

## Format isi berita (`body`)

Setiap baris di `body` adalah satu blok:

| Awalan baris | Hasil |
|---|---|
| biasa | paragraf |
| `## ` | subjudul |
| `- ` | butir daftar |
| `> ` | kutipan |

## Status tampilan

| Keadaan | Yang tampil |
|---|---|
| Data belum termuat | Bingkai "Memuat berita..." |
| Gagal memuat | Empty state "Berita belum dapat dimuat" dengan tombol muat ulang |
| Tidak ada berita terbit | Empty state "Belum ada berita terbit" beserta bingkai foto cadangan |
| Ada berita | Featured story + berita pendamping + daftar lengkap + halaman detail |

## Redeploy

- Berkas JSON: cukup unggah ulang folder ke Netlify (atau `git push`).
- Tabel Supabase: tidak perlu deploy. Data diambil langsung dari database
  setiap kali halaman dibuka.
