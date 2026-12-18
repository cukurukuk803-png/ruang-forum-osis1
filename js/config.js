const CFG={adminIdleMin:30};
// Asset static. Nama file ber-spasi di-encode otomatis oleh assetUrl().
const enc=p=>String(p).split('/').map(encodeURIComponent).join('/');

const A={
  logo:'/assets/images/logo.jpg',
  posters:['/assets/images/poster-1.jpg','/assets/images/poster-2.jpg','/assets/images/poster-3.jpg','/assets/images/poster-4.jpg','/assets/images/poster-5.jpg','/assets/images/poster-6.jpg','/assets/images/poster-7.jpg','/assets/images/poster-8.jpg'],
  snd:{tap:'/assets/audio/tap.mp3',send:'/assets/audio/send.mp3',in:'/assets/audio/incoming.mp3',err:'/assets/audio/error.mp3',ok:'/assets/audio/admin-success.mp3',out:'/assets/audio/logout.mp3'},

  brand:{
    name:'Ruang Forum OSIS',
    tagline:'Platform Komunitas Siswa SMP Kota Mataram',
    short:'Ruang OSIS'
  },

  // Folder aset: /assets/foto, /assets/berita, /assets/audio, /assets/background
  // Ganti file fotonya di lokasi yang sama — tanpa perlu menyentuh CSS atau JS.
  photos:{
    // Kolase hero — urutan & peran desain slot (bukan pernyataan isi foto).
    hero:[
      {key:'a',file:'foto 1.webp',role:'Foto utama hero (slot A) — paling dominan, sisi kanan atas',ratio:'3/2',tone:'cream',focal:'50% 45%',alt:'Foto utama dari galeri Ruang Forum OSIS'},
      {key:'b',file:'foto 2.webp',role:'Slot B — landscape kecil, sisi kiri atas',ratio:'1/1',tone:'ice',focal:'50% 40%',alt:'Foto pendamping dari galeri Ruang Forum OSIS'},
      {key:'c',file:'foto 3.webp',role:'Slot C — potret, sisi kiri bawah',ratio:'3/4',tone:'yellow',focal:'50% 35%',alt:'Foto potret dari galeri Ruang Forum OSIS'},
      {key:'d',file:'foto 4.webp',role:'Slot D — landscape, bagian bawah tengah',ratio:'1/1',tone:'blue',focal:'50% 50%',alt:'Foto pendamping dari galeri Ruang Forum OSIS'},
      {key:'e',file:'foto 5.jpg',role:'Slot E — potret kecil, sudut kanan bawah',ratio:'3/4',tone:'ice',focal:'50% 50%',alt:'Foto pendamping dari galeri Ruang Forum OSIS'},
      {key:'f',file:'foto 6.jpg',role:'Slot F — foto kecil penjaga ritme kolase',ratio:'3/2',tone:'cream',focal:'50% 50%',alt:'Foto pendamping dari galeri Ruang Forum OSIS'}
    ],
    // Section cerita & kolaborasi (kisah, kegiatan, Wheat).
    story:[
      {key:'s1',file:'foto 3.webp',role:'Foto utama section Cerita & Kolaborasi',ratio:'4/5',tone:'cream',focal:'50% 40%',alt:'Foto dari galeri Ruang Forum OSIS'},
      {key:'s2',file:'foto 1.webp',role:'Foto pendamping section Cerita & Kolaborasi',ratio:'16/9',tone:'ice',focal:'50% 50%',alt:'Foto pendamping dari galeri Ruang Forum OSIS'}
    ]
  },

  // Foto berita mengikuti pola "berita N.jpg".
  newsPhotos:n=>`/assets/berita/${encodeURIComponent('berita '+n+'.jpg')}`,

  // Latar video hero (16/9). File opsional — halaman tetap utuh tanpa file ini.
  background:{video:'/assets/background/landing-background.mp4',poster:'/assets/background/landing-poster.jpg'},

  // Sumber data berita & agenda: PostgreSQL (kalau tabel sudah dibuat) dengan fallback JSON statis.
  news:{table:'news_posts',file:'/data/berita.json'},
  agenda:{table:'events',file:'/data/agenda.json'},

  // Navigasi publik.
  nav:[
    {to:'/',label:'Beranda'},
    {to:'/forum',label:'Forum Diskusi'},
    {to:'/kegiatan',label:'Kegiatan'},
    {to:'/berita',label:'Berita Sekolah'},
    {to:'/profil-osis',label:'Profil OSIS'}
  ],

  // Alur "Gabung Sekarang" — menuju sign in siswa yang sudah tersedia.
  joinTo:'/signin'
};

// URL aset foto (menangani spasi pada nama file).
const assetUrl=(dir,file)=>`/assets/${dir}/${enc(file)}`;
