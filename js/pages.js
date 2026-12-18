'use strict';
/* ==========================================================================
   Halaman publik: berita, kegiatan, profil OSIS, forum, poster.
   Semua memakai kerangka navbar + footer yang sama dengan landing page.
   ========================================================================== */

function pageTop(o){
  return h('section',{class:'page-top'},
    h('div',{class:'wrap'},
      h('nav',{class:'crumbs','aria-label':'Remah roti'},
        h('a',{href:'/'},'Beranda'),h('span',{class:'dotsep'}),
        h('span',{},o.crumb||'')),
      o.eyebrow?h('span',{class:'eyebrow'},o.eyebrow):null,
      h('h1',{},o.title),
      o.text?h('p',{class:'lede'},o.text):null));
}

// ---------- Parser isi berita ----------
function renderBody(blocks){
  const out=h('div',{class:'article__body'});
  let list=null;
  const flush=()=>{if(list){out.append(list);list=null}};
  for(const raw of blocks||[]){
    const t=String(raw).trim();
    if(!t)continue;
    if(t.startsWith('## ')){flush();out.append(h('h3',{},t.slice(3)))}
    else if(t.startsWith('> ')){flush();out.append(h('blockquote',{},t.slice(2)))}
    else if(t.startsWith('- ')){
      if(!list)list=h('ul');
      list.append(h('li',{},t.slice(2)));
    }
    else{
      flush()
      let part=''
      for(const sentence of t.split(/(?<=[.!?])\s+/)){
        if(part.length>220){out.append(h('p',{},part));part=''}
        part+=(part?' ':'')+sentence
      }
      if(part)out.append(h('p',{},part))
    }
  }
  flush();
  return out;
}

// ---------- Daftar berita ----------
function newsIndexPage(){
  const{main}=publicShell({active:'/berita'});
  document.title='Berita Sekolah · '+A.brand.name;
  main.append(pageTop({crumb:'Berita Sekolah',eyebrow:'Kabar Sekolah',title:'BERITA SEKOLAH',
    text:'Kabar kegiatan, keputusan OSIS, dan informasi penting untuk seluruh siswa.'}));

  const body=h('div',{class:'wrap'},loadingBlock('Memuat berita…'));
  main.append(h('section',{class:'sec'},body));

  CONTENT.news().then(({published,drafts})=>{
    body.replaceChildren();
    if(published.length){
      body.append(h('div',{class:'newslist'},...published.map(newsItem)));
      MOTION.stagger([...body.querySelectorAll('.news-item')],.07);
    }else{
      body.append(emptyState({icon:'news',title:'Belum ada berita terbit',
        text:'Belum ada berita yang dipublikasikan. Begitu berita tervalidasi masuk, daftar lengkapnya akan tampil di halaman ini.',
        frames:true}));
    }
    if(drafts.length){
      body.append(h('div',{class:'sec-head sec-head--spaced'},
        h('span',{class:'eyebrow'},'Belum Terbit'),
        h('h2',{},'NASKAH PERSIAPAN'),
        h('p',{},'Naskah di bawah ini masih berstatus draf, jadi belum ditampilkan sebagai berita sungguhan. Terbitkan lewat berkas data/berita.json atau dashboard admin.')));
      const list=h('div',{class:'newslist'});
      drafts.forEach(d=>{
        list.append(h('article',{class:'news-item is-draft'},
          h('a',{href:'/berita/'+d.slug,'aria-label':d.title},photo({src:d.image,alt:d.title,ratio:'16/9'})),
          h('div',{class:'news-meta'},h('span',{class:'tag outline'},'Draf'),h('span',{class:'dotsep'}),
            h('span',{},d.publishedAt?fmtDate(d.publishedAt):'Tanggal belum ditentukan')),
          h('h4',{},h('a',{href:'/berita/'+d.slug},d.title)),
          d.excerpt?h('p',{},d.excerpt):null));
      });
      body.append(list);
    }
  }).catch(()=>{
    body.replaceChildren(emptyState({icon:'news',title:'Berita belum dapat dimuat',
      text:'Terjadi kendala saat mengambil data berita. Coba muat ulang halaman ini sebentar lagi.'}));
  });
  MOTION.reveal(main);
}

// ---------- Detail berita ----------
function newsDetailPage(slug){
  const{main}=publicShell({active:'/berita'});
  document.title='Berita · '+A.brand.name;
  const body=h('div',{class:'wrap'},loadingBlock('Memuat naskah…'));
  main.append(h('section',{class:'sec article-sec'},body));

  CONTENT.news().then(({published,drafts})=>{
    const n=published.find(x=>x.slug===slug)||drafts.find(x=>x.slug===slug);
    if(!n){
      document.title='Berita tidak ditemukan · '+A.brand.name;
      body.replaceChildren(h('section',{class:'page-top'},
        h('div',{class:'wrap'},
          h('nav',{class:'crumbs','aria-label':'Remah roti'},h('a',{href:'/berita'},'Berita Sekolah'),h('span',{class:'dotsep'}),h('span',{},'Tidak ditemukan')),
          h('h1',{},'BERITA TIDAK DITEMUKAN'),
          h('p',{class:'lede'},'Naskah yang kamu cari sudah tidak terbit atau tautannya keliru.'),
          h('a',{class:'ln',href:'/berita'},'Kembali ke daftar berita',ico('arrow')))));
      return;
    }
    document.title=n.title+' · '+A.brand.name;
    const draft=n.status!=='published';
    body.replaceChildren(h('article',{class:'article'},
      h('div',{class:'article__media'},photo({src:n.image,alt:n.title,ratio:'16/9',priority:true})),
      h('div',{},
        h('nav',{class:'crumbs','aria-label':'Remah roti'},
          h('a',{href:'/'},'Beranda'),h('span',{class:'dotsep'}),
          h('a',{href:'/berita'},'Berita Sekolah'),h('span',{class:'dotsep'}),h('span',{},n.category||'Berita')),
        h('div',{class:'article__head'},
          draft?h('span',{class:'tag outline'},'Naskah draf — belum dipublikasikan'):h('span',{class:'tag y'},n.category||'Berita'),
          h('h1',{},n.title),
          h('span',{class:'reading-time'},Math.max(1,Math.ceil(n.body.join(' ').trim().split(/\s+/).length/190))+' menit baca'),
          h('div',{class:'news-meta'},
            h('span',{class:'when'},ico('calendar')),
            h('time',{datetime:n.publishedAt||''},n.publishedAt?fmtDateFull(n.publishedAt):'Tanggal belum ditentukan')),
          n.excerpt?h('p',{},n.excerpt):null),
        renderBody(n.body),
        h('div',{class:'article__back'},h('a',{class:'ln',href:'/berita'},'Semua berita',ico('arrow'))))));
  }).catch(()=>{
    body.replaceChildren(emptyState({icon:'news',title:'Berita belum dapat dimuat',
      text:'Terjadi kendala saat membuka naskah ini. Coba muat ulang halaman ini sebentar lagi.'}));
  });
  MOTION.reveal(main);
}

// ---------- Kegiatan ----------
function eventsPage(){
  const{main}=publicShell({active:'/kegiatan'});
  document.title='Kegiatan · '+A.brand.name;
  main.append(pageTop({crumb:'Kegiatan',eyebrow:'Agenda & Poster',title:'KEGIATAN',
    text:'Agenda kegiatan OSIS dan poster edukasi yang bisa dipelajari bersama.'}));

  const ag=h('div',{class:'wrap'},loadingBlock('Memuat agenda…'));
  main.append(h('section',{class:'sec'},ag));

  const posters=h('div',{class:'wrap'});
  main.append(h('section',{class:'sec cream'},
    h('div',{class:'sec-head'},
      h('span',{class:'eyebrow'},'Poster Edukasi'),
      h('h2',{},'POSTER YANG BISA KAMU PELAJARI'),
      h('p',{},'Kumpulan poster edukasi OSIS. Ketuk untuk melihat layar penuh dan memperbesar gambar.'),
      h('a',{class:'ln',href:'/posters'},'Buka semua poster',ico('arrow'))),
    posters));

  CONTENT.agenda().then(({published})=>{
    ag.replaceChildren();
    if(published.length){
      ag.append(h('div',{class:'events'},...published.map(e=>{
        const d=e.startsAt?new Date(e.startsAt):null;
        return h('article',{class:'event'},
          h('div',{class:'event__side'},
            h('div',{class:'agenda__date'},h('b',{},d?fmtDay(e.startsAt):'—'),h('span',{},d?fmtMon(e.startsAt):'tbd')),
            d?h('div',{class:'event__when'},ico('clock'),fmtDateFull(e.startsAt)):null,
            e.location?h('div',{class:'event__when'},ico('pin'),e.location):null),
          h('div',{},
            h('div',{class:'event__head'},h('span',{class:'tag outline'},e.category||'Kegiatan')),
            h('h3',{},e.title),
            e.description?h('p',{},e.description):null));
      })));
      MOTION.stagger([...ag.querySelectorAll('.event')],.07);
    }else{
      ag.append(emptyState({icon:'calendar',title:'Belum ada agenda terdaftar',
        text:'Jadwal kegiatan OSIS akan tampil di sini begitu kurikulum kegiatan dipublikasikan.'}));
    }
  });

  posters.append(h('div',{class:'pgrid'},...A.posters.map((p,k)=>
    h('button',{type:'button',class:'pth','aria-label':'Buka poster '+(k+1),
      onclick:()=>document.body.append(viewer({required:false,start:k}))},
      h('img',{src:p,alt:'Poster edukasi OSIS nomor '+(k+1),loading:'lazy'})))));
  MOTION.reveal(main);
}

// ---------- Galeri poster ----------
function postersPage(){
  const{main}=publicShell({active:''});
  document.title='Poster Edukasi · '+A.brand.name;
  main.append(pageTop({crumb:'Poster Edukasi',eyebrow:'Galeri',title:'POSTER EDUKASI',
    text:'Ketuk poster untuk melihat layar penuh. Ketuk lagi gambarnya untuk memperbesar.'}));
  main.append(h('section',{class:'sec',style:'padding-top:22px'},
    h('div',{class:'wrap'},
      h('div',{class:'pgrid'},...A.posters.map((p,k)=>
        h('button',{type:'button',class:'pth','aria-label':'Buka poster '+(k+1),
          onclick:()=>document.body.append(viewer({required:false,start:k}))},
          h('img',{src:p,alt:'Poster edukasi OSIS nomor '+(k+1),loading:'lazy'}))
      ))
    )
  ));
  MOTION.reveal(main);
}

// ---------- Profil OSIS ----------
function aboutPage(){
  const{main}=publicShell({active:'/profil-osis'});
  document.title='Profil OSIS · '+A.brand.name;
  main.append(pageTop({crumb:'Profil OSIS',eyebrow:'Tentang Ruang Ini',title:'PROFIL OSIS',
    text:'OSIS adalah bagian dari siswa yang bekerja untuk teman-temannya sendiri. Ruang ini adalah tempat semua itu bertemu.'}));

  const s=A.photos.story[1]||A.photos.story[0];
  main.append(h('section',{class:'sec'},
    h('div',{class:'wrap'},
      h('div',{class:'about'},
        h('div',{},
          h('h2',{},'OSIS bukan struktur hierarki, tapi ruang berbagi.'),
          h('p',{},'OSIS merupakan bagian dari siswa yang biasanya bergerak lewat kepengurusan dan acara. Ruang Forum OSIS memberi tempat bagi bagian yang sering luput: suara biasa dari siswa yang bukan panitia, bukan ketua kelas, dan tidak punya bawahan.'),
          h('p',{},'Tiga hal yang selalu ada di sini: obrolan publik yang bisa dibaca semua siswa, pesan privat yang hanya terlihat oleh pengurus OSIS, dan mode anonim untuk hal-hal yang sulit.'),
          h('p',{},'Semua identitas disimpan seperlunya. Mode anonim menyembunyikan nama dan kelas dari siswa lain dan dari pengurus, dan bisa dimatikan kembali kapan saja dari halaman Profil.'),
          h('a',{class:'ln',href:A.joinTo},'Gabung ke ruang ini',ico('arrow'))),
        h('div',{},photo({src:assetUrl('foto',s.file),alt:s.alt,tone:s.tone,focal:s.focal,ratio:'16/9'}))))));

  const cards=[
    {t:'Obrolan Publik',d:'Satu ruang terbuka untuk semua siswa. Tulis pertanyaan, pengalaman, atau kabar kegiatan. Tidak perlu identitas lengkap untuk ikut berdiskusi.'},
    {t:'Pesan Privat',d:'Jalur satu-ke-satu dengan pengurus OSIS. Untuk hal yang ingin kamu sampaikan tanpa harus tampil di depan semua orang.'},
    {t:'Mode Anonim',d:'Nama dan kelas disembunyikan di setiap pesan berikutnya. Bisa diubah kapan saja lewat Profil, tanpa kehilangan riwayat.'},
    {t:'Poster Edukasi',d:'Sekumpulan poster yang wajib dibaca sebelum masuk ruang obrolan, sebagai pengingat cara bergaul dan berbagi.'},
    {t:'Asisten AI',d:'Bantuan cepat untuk hal-hal praktis yang sering ditanyakan, dengan catatan bahwa keputusan tetap milik kamu.'},
    {t:'Agenda Kegiatan',d:'Kabar kegiatan dipublikasikan di satu tempat agar tidak ada yang terlewat.'}
  ];
  main.append(h('section',{class:'sec cream'},
    h('div',{class:'wrap'},
      h('div',{class:'sec-head'},
        h('span',{class:'eyebrow'},'Isi Ruang'),
        h('h2',{},'APA YANG ADA DI DALAM'),
        h('p',{},'Enam hal yang bisa kamu pakai di Ruang Forum OSIS.')),
      h('div',{class:'about__grid'},...cards.map(c=>h('div',{class:'about-card'},h('b',{},c.t),h('p',{},c.d)))))));
  MOTION.reveal(main);
}

// ---------- Forum publik ----------
function forumPage(){
  const{main}=publicShell({active:'/forum'});
  document.title='Forum Diskusi · '+A.brand.name;

  // Siswa yang sudah masuk dan melewati poster wajib: ruang obrolan penuh.
  if(me&&gateOk){
    const inner=h('div',{class:'wrap'});
    main.append(h('section',{class:'sec sec--chat'},inner));
    pub(inner);
    MOTION.reveal(main);
    return;
  }

  main.append(pageTop({crumb:'Forum Diskusi',eyebrow:'Ruang Obrolan',title:'FORUM DISKUSI',
    text:'Ini ruang obrolan terbuka untuk semua siswa. Baca dulu pesan-pesan di bawah, lalu daftar untuk ikut berdiskusi.'}));

  const body=h('div',{class:'wrap'});
  main.append(h('section',{class:'sec',style:'padding-top:22px'},body));

  body.append(h('div',{class:'chat-note'},
    h('p',{},'Untuk ikut berdiskusi, buat identitas siswa dulu. Namamu hanya dipakai di ruang ini, dan bisa disembunyikan lewat mode anonim.'),
    h('a',{class:'btn y',href:A.joinTo},'Gabung Sekarang',ico('arrow'))));

  const pre=h('div',{class:'chat-preview'});
  body.append(pre);
  pre.append(h('div',{class:'empty'},h('b',{},'Memuat pesan…'),h('p',{},'Sebentar, kami ambil pesan terbaru dari ruang obrolan.')));

  CONTENT.forumHighlights(8).then(items=>{
    pre.replaceChildren();
    if(!items.length){
      pre.append(emptyState({icon:'chat',title:'Belum ada pesan',
        text:'Belum ada pesan di ruang obrolan publik. Kamu bisa menjadi yang pertama.'}));
      return;
    }
    items.forEach(m=>{
      pre.append(h('div',{class:'m'},
        h('div',{class:'meta'},h('b',{},m.author),m.cls?h('span',{},'· '+m.cls):null,
          m.isAnon?h('span',{class:'tag'},'Anonim'):null,
          h('span',{class:'dotsep'}),h('time',{datetime:m.createdAt||''},timeAgo(m.createdAt))),
        h('div',{class:'bub'},readable(m.body,420))));
    });
    MOTION.stagger([...pre.querySelectorAll('.m')],.05);
  });
  MOTION.reveal(main);
}
