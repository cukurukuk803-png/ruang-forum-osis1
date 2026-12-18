# Riset Ruang Forum OSIS

## Arah visual dan interaksi

Dari enam video MP4 di [references](../references), dua video pertama memiliki hash SHA-256 yang sama. Empat video lain memperlihatkan sidebar kaca, navigasi tab, prinsip gerak dan login musim gugur. Keduanya disimpan sesuai nama kiriman. Panduan video mencakup penekanan judul, pengurangan garis dan elemen dekoratif, hierarki CTA, ruang antarbagian, tekstur, animasi data, stagger dan parallax. Di sini satu tombol utama mengarahkan siswa mulai menulis. Latar pantai dan bunga mengisi tepi, teks disusun di tengah. Tekstur lembut berasal dari render objek dan noise pada air. Tangkapan layar lentera hanya tersedia secara visual dalam percakapan. Ciri bentuknya dicatat di [brief](PROMPT-CODEX.md).

## Implementasi yang dipelajari

| Referensi kode | Teknik yang relevan |
|---|---|
| [Bruno Arizio](https://github.com/bizarro/bruno-arizio) | Vanilla JS, GSAP, Three.js dan Locomotive Scroll. Judul masuk melalui mask bergiliran. |
| [Bizarro](https://github.com/bizarro/bizar.ro) | GSAP, Lodash, OGL, reveal paragraf per baris. |
| [Bruno Simon](https://github.com/brunosimon/folio-2019) | Three.js, GSAP dan Howler. Cahaya, kamera dan suara menyatukan interaksi. |
| [Solterra](https://github.com/annoris/solterra) | Demo React, ScrollSmoother, SplitText, galeri foto pinned. |
| [Northlight](https://github.com/Cheemaboi/NORTHLIGHT) | Demo Lenis, R3F, Draggable dan InertiaPlugin untuk galeri. |
| [Zentry-inspired](https://github.com/adrianhajdin/award-winning-website) | Demo GSAP dan react-use, navbar responsif dan frame clip-path. |
| [iPhone](https://github.com/adrianhajdin/iphone) | Demo Three.js, R3F dan GSAP, hierarki produk 3D dan carousel. |
| [Codrops](https://github.com/codrops/OnScrollTypographyAnimations) | ScrollTrigger dan Splitting.js pada karakter. |

Akses langsung galeri Awwwards, Godly dan Siteinspire dibatasi pada tahap riset. Atribusi teknis mengacu pada kode atau README proyek terkait. Demo independen tidak memastikan stack situs komersial aslinya.

## Keputusan teknologi

- [GSAP](https://github.com/greensock/GSAP) dengan native scrolling menjaga gesture Android. ScrollTrigger menangani pin dan scrub. Lenis atau Locomotive menambah pengelolaan scroll. Motion untuk React dan R3F memerlukan adaptasi stack. SplitText gratis sejak GSAP 3.13 dan mendukung re-split. SplitType juga tersedia.
- Ukuran gzip terukur pada sampel GSAP 3.13 sekitar 28,1 KB core, 17,8 KB ScrollTrigger dan 3,4 KB SplitText. SplitType 4,5 KB, Lenis 4,8 KB, ScrollSmoother 5,5 KB, Barba 9,9 KB. Ukuran aktual bergantung versi dan kompresi.
- quickTo dan Pointer Events untuk magnet desktop. Draggable dan InertiaPlugin tersedia untuk swipe galeri. Pendulum khusus menghitung gravitasi dan redaman untuk lentera. View Transitions API dengan fallback GSAP menjaga router.
- [Three.js](https://threejs.org/) memberi kendali shader, instancing, kamera dan morph target. model-viewer cocok untuk pratinjau tunggal. Core dan renderer r180 sekitar 179 KB gzip, dimuat terpisah dari konten awal. [Blender glTF](https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html) untuk ekspor. Eevee untuk preview, Cycles untuk gambar cadangan. SSS dan glow direkonstruksi saat runtime.
- Inspirasi komponen meliputi [NumberFlow](https://number-flow.barvian.me/) dan [CountUp.js](https://inorganik.github.io/countUp.js/) untuk angka stabil, Linear dan Stripe untuk fokus form, GitHub Primer dan Notion untuk keadaan kosong, serta [Cuberto](https://github.com/Cuberto/mouse-follower) untuk respons pointer. Pendekatan editorial terinspirasi The Creative Independent, It's Nice That, Day One dan Are.na.
- Uji Chromium pada lebar 320, 390, 768, 1024, 1360, 1920. Pengujian lokal bukan jaminan performa perangkat Android. Anggaran frame 16,67 ms pada 60 Hz. Periksa ulang setelah interaksi karena audit muat awal tidak mengukur kerja WebGL saat pengguna bermain.
