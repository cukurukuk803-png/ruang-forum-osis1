# Katalog taman pantai

Unduh [Katalog.html](../art/Katalog.html) lalu buka dengan browser yang mendukung WebGL2. Tiga puluh detik pertama bisa dipakai untuk memilih hurricane, memutar rangka dengan jari, dan mengunduh GLB. Semua 22 model, Three.js, kontrol kamera, dan lisensi Three.js tertanam dalam HTML. Tidak ada permintaan jaringan atau kebutuhan menginstal Blender. Penampil berkas bawaan beberapa HP memblokir skrip. Dalam hal itu buka HTML di browser.

## Isi

[Folder GLB](../assets/garden) · [Nama node dan jumlah segitiga](../assets/garden/catalog.json) · [Sumber Blender](../art/Taman.blend)

| Berkas GLB | Titik dan kontrol |
|---|---|
| hurricane | Hook di puncak kawat. LanternBody berada di engsel. Guard, Bail, Chimney, Diffuser, Trim, Vent, Burner dan Reservoir dapat dipilih sendiri. Material Amber untuk intensitas cahaya. |
| daisy, cosmos, sunflower, poppy, plumeria, cornflower, tulip | Pangkal tangkai di titik nol. Node Stem, Leaf, Bloom, Petals, Stamens dan Disk, dengan akhiran numerik Blender per jenis. Putar Bloom untuk menggerakkan kepala bunga. |
| stem, leaf, petals | Komponen terpisah dari daisy dalam posisi perakitannya. Atur kembali posisi lokal bila dipasang pada tanaman lain. |
| grass, soil | Rumpun rumput dengan node Blade terpisah, permukaan tanah bergelombang berukuran 8 × 3 m. |
| beach, foam, ocean | Pasir, garis buih dan bidang air. Ocean memiliki morph target Swell dan Ripple. Kontrol bobot 0–1 secara bergantian untuk gelombang. |
| sky, sun, cloud | Bola langit dengan normal ke dalam, matahari emisif dan awan dengan komponen Vapour. Atur posisi terpisah sesuai kamera. |
| ../asa, ../asa-mobile | Gumpalan Cahaya dengan shape key Bloom, dua tingkat detail. Sumber di art/Lantern.blend. |
| ../pendant | Versi alternatif lampion kertas dari art/Lentera.blend. Lentera aktif adalah hurricane dari art/Taman.blend. |

Semua ekspor memakai glTF 2.0, meter, sumbu Y ke atas. File sumber Blender memakai Z ke atas. Kamera di Taman.blend menghadap koleksi contoh. Setiap model dapat dipindah sendiri. Katalog memperlihatkan geometri dengan pencahayaan netral. Efek pantai lengkap dapat dilihat di beranda.

## Kontrol situs

- Geser lentera dan lepaskan, atau ketuk dan gunakan tombol panah. Tali berputar di jangkar. Badan lentera tetap tegak pada engsel.
- Usap ke kiri atau kanan untuk mengarahkan angin. Tekan Jeda suasana untuk menahan animasi lingkungan. Pengaturan reduced motion di sistem menghentikan gerakan otomatis.
- js/pendants.js mengatur fisika, input, penghentian di luar layar dan tampilan cadangan. js/shades.js memuat model setelah interaksi, menyatukan bagian tanaman untuk instancing, membengkokkan batang menurut ketinggian lewat vertex shader, dan menggambar air serta kilau dengan fragment shader.
- Langit, matahari, awan dan pantai di versi web menggunakan CSS dan shader ringan. GLB lingkungan disertakan terpisah untuk komposisi 3D berikutnya. Pada perangkat hemat data atau tanpa WebGL2, browser memakai WebP render Blender dan CSS. Tidak ada gambar generatif pada taman.
- Foto asli berada di assets/foto, audio di assets/audio dan delapan poster di assets/images. Berkas arsip situs awal tetap utuh di root.

## Pembuatan ulang oleh agen

Sumber aset dan ekspor final disertakan. Perubahan posisi, cahaya, warna, shader atau interaksi tidak memerlukan Blender. Jika geometri harus diganti, agen yang memiliki Blender 4.3 dapat menjalankan art/garden.py dari root dalam mode background. Render PNG transparan dikonversi ke WebP kualitas 92. art/field.mjs menggunakan ImageMagick untuk menyusun dua lapisan bunga. art/pack-viewer.mjs memakai esbuild dari PATH atau variabel ESBUILD untuk membuat ulang Katalog.html. Uji tests/assets.mjs memeriksa header GLB, nama node, morph target dan kecocokan salinan katalog. Jangan menimpa pekerjaan manual di file blend tanpa mencadangkannya.
