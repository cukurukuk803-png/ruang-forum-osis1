'use strict';
/* ==========================================================================
   Halaman publik: berita, kegiatan, profil OSIS, forum, poster.
   Semua memakai kerangka navbar + footer yang sama dengan landing page.
   ========================================================================== */

function pageTop(o){
  return h('section',{class:'page-top'},location.pathname==='/posters'?reefScene():skyScene(),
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
  main.append(pageTop({crumb:'Berita Sekolah',eyebrow:'Kabar Sekolah',title:'Berita sekolah',
    text:'Kabar kegiatan, keputusan OSIS, dan informasi penting untuk seluruh siswa.'}));

  const body=h('div',{class:'wrap'},loadingBlock('Memuat berita…'));
  main.append(h('section',{class:'sec'},body));

  CONTENT.news().then(({published})=>{
    body.replaceChildren();
    if(published.length){
      body.append(h('div',{class:'newslist'},...published.map(newsItem)));
      MOTION.stagger([...body.querySelectorAll('.news-item')],.07);
    }else{
      body.append(emptyState({icon:'news',title:'Belum ada berita terbit',
        text:'Belum ada berita yang dipublikasikan. Begitu berita tervalidasi masuk, daftar lengkapnya akan tampil di halaman ini.',
        frames:true}));
    }
  }).catch(e=>body.replaceChildren(retryBlock(e)));
  MOTION.reveal(main);
}

// ---------- Detail berita ----------
function newsDetailPage(slug){
  const{main}=publicShell({active:'/berita'});
  document.title='Berita · '+A.brand.name;
  const body=h('div',{class:'wrap'},loadingBlock('Memuat naskah…'));
  main.append(h('section',{class:'sec article-sec'},body));

  CONTENT.newsBySlug(slug).then(n=>{
    if(!body.isConnected)return
    if(!n){
      document.title='Berita tidak ditemukan · '+A.brand.name;
      body.replaceChildren(h('section',{class:'page-top'},location.pathname==='/posters'?reefScene():skyScene(),
        h('div',{class:'wrap'},
          h('nav',{class:'crumbs','aria-label':'Remah roti'},h('a',{href:'/berita'},'Berita Sekolah'),h('span',{class:'dotsep'}),h('span',{},'Tidak ditemukan')),
          h('h1',{},'Berita tidak ditemukan'),
          h('p',{class:'lede'},'Naskah yang kamu cari sudah tidak terbit atau tautannya keliru.'),
          h('a',{class:'ln',href:'/berita'},'Kembali ke daftar berita',ico('arrow')))));
      return;
    }
    if(!body.isConnected)return
    document.title=n.title+' · '+A.brand.name;

    body.replaceChildren(h('article',{class:'article'},h('div',{class:'reading-line','aria-hidden':'true'}),
      h('div',{class:'article__media'},photo({src:n.image,alt:n.title,ratio:'16/9',priority:true})),
      h('div',{},
        h('nav',{class:'crumbs','aria-label':'Remah roti'},
          h('a',{href:'/'},'Beranda'),h('span',{class:'dotsep'}),
          h('a',{href:'/berita'},'Berita Sekolah'),h('span',{class:'dotsep'}),h('span',{},n.category||'Berita')),
        h('div',{class:'article__head'},
          h('span',{class:'tag y'},n.category||'Berita'),
          h('h1',{},n.title),
          h('span',{class:'reading-time'},readingTime(n)),
          h('div',{class:'news-meta'},
            h('span',{class:'when'},ico('calendar')),
            h('time',{datetime:n.publishedAt||''},n.publishedAt?fmtDateFull(n.publishedAt):'Tanggal belum ditentukan')),
          n.excerpt?h('p',{},n.excerpt):null),
        renderBody(n.body),
        h('div',{class:'article__back'},h('a',{class:'ln',href:'/berita'},'Semua berita',ico('arrow'))))));
  }).catch(e=>body.replaceChildren(retryBlock(e)));
  MOTION.reveal(main);
}

// ---------- Kegiatan ----------
function eventsPage(){
  const{main}=publicShell({active:'/kegiatan'});
  document.title='Kegiatan · '+A.brand.name;
  main.append(pageTop({crumb:'Kegiatan',eyebrow:'Agenda & Poster',title:'Kegiatan',
    text:'Agenda kegiatan OSIS dan poster edukasi yang bisa dipelajari bersama.'}));

  const ag=h('div',{class:'wrap'},loadingBlock('Memuat agenda…'));
  main.append(h('section',{class:'sec'},ag));

  const posters=h('div',{class:'wrap'});
  main.append(h('section',{class:'sec cream'},
    h('div',{class:'sec-head'},
      h('span',{class:'eyebrow'},'Poster Edukasi'),
      h('h2',{},'Poster pilihan OSIS'),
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
            d?h('div',{class:'event__when'},ico('clock'),eventTime(e.startsAt)):null,
            e.location?h('div',{class:'event__when'},ico('pin'),e.location):null),
          h('div',{},
            h('div',{class:'event__head'},h('span',{class:'tag outline'},e.category||'Kegiatan')),
            h('h3',{},e.title),
            e.description?h('p',{},readable(e.description,320)):null));
      })));
      MOTION.stagger([...ag.querySelectorAll('.event')],.07);
    }else{
      ag.append(emptyState({icon:'calendar',title:'Belum ada agenda terdaftar',
        text:'Kegiatan selanjutnya akan muncul di sini setelah diumumkan OSIS.'}));
    }
  }).catch(e=>ag.replaceChildren(retryBlock(e)));

  posters.append(h('div',{class:'pgrid'},...A.posters.map(posterCard)));
  MOTION.reveal(main);
}

// ---------- Galeri poster ----------
function postersPage(){
  const{main}=publicShell({active:'/posters'});
  document.title='Poster Edukasi · '+A.brand.name;
  main.append(pageTop({crumb:'Poster Edukasi',eyebrow:'Galeri',title:'Poster edukasi',
    text:'Pilih topik yang kamu butuhkan. Ketuk bagian poster yang ingin kamu baca lebih dekat.'}));
  const cards=A.posters.map(posterCard)
  const topics=[['Semua',null],['Perundungan',[0,5]],['Kesehatan',[1,2,3]],['Keamanan diri',[4,6,7]]]
  const filters=h('div',{class:'topic-filters',role:'group','aria-label':'Topik poster'})
  const count=h('span',{role:'status'},cards.length+' poster')
  for(const [label,ids] of topics){
    const choice=h('button',{type:'button','aria-pressed':String(!ids)},label)
    choice.onclick=()=>{
      for(const item of filters.children)item.setAttribute('aria-pressed',String(item===choice))
      cards.forEach((card,i)=>card.hidden=!!ids&&!ids.includes(i))
      count.textContent=(ids?.length||cards.length)+' poster'
    }
    filters.append(choice)
  }
  main.append(h('section',{class:'sec gallery'},h('div',{class:'wrap'},
    h('div',{class:'gallery-tools'},filters,count),h('div',{class:'pgrid'},...cards))))
  MOTION.reveal(main);
}

// ---------- Profil OSIS ----------
function aboutPage(){
  const{main}=publicShell({active:'/profil-osis'});
  document.title='Profil OSIS · '+A.brand.name;
  main.append(pageTop({crumb:'Profil OSIS',eyebrow:'Tentang Ruang Ini',title:'Profil OSIS',
    text:'Kenali teman-teman yang mendengarkan ceritamu dan menyusun kegiatan bersama.'}));

  const s=A.photos.story[1]||A.photos.story[0];
  main.append(h('section',{class:'sec'},
    h('div',{class:'wrap'},
      h('div',{class:'about'},
        h('div',{},
          h('h2',{},'Ruang untuk suara setiap siswa.'),
          h('p',{},'Ada ide kegiatan, ingin berbagi pengalaman, atau butuh teman bicara? Semua siswa SMP Kota Mataram bisa ikut bercerita di sini.'),
          h('p',{},'Semua pengunjung bisa membaca forum publik. Untuk cerita pribadi, pilih pesan privat yang hanya bisa dibaca olehmu dan pengurus OSIS.'),
          h('p',{},'Semua identitas disimpan seperlunya. Mode anonim menyembunyikan nama dan kelas dari siswa lain dan dari pengurus, dan bisa dimatikan kembali kapan saja dari halaman Profil.'),
          h('a',{class:'ln',href:A.joinTo},'Gabung ke ruang ini',ico('arrow'))),
        h('div',{},photo({src:assetUrl('foto',s.file),alt:s.alt,tone:s.tone,focal:s.focal,ratio:'16/9'}))))));

  const cards=[
    {to:'/forum',t:'Obrolan Publik',d:'Satu ruang terbuka untuk semua siswa. Tulis pertanyaan, pengalaman, atau kabar kegiatan. Tidak perlu identitas lengkap untuk ikut berdiskusi.'},
    {to:isAdmin?'/admin':me?'/private':'/signin',t:'Pesan Privat',d:'Jalur satu-ke-satu dengan pengurus OSIS. Untuk hal yang ingin kamu sampaikan tanpa harus tampil di depan semua orang.'},
    {to:me?'/profile':isAdmin?'/admin':'/signin',t:'Mode Anonim',d:'Nama dan kelas disembunyikan di setiap pesan berikutnya. Bisa diubah kapan saja lewat Profil, tanpa kehilangan riwayat.'},
    {to:'/posters',t:'Poster Edukasi',d:'Sekumpulan poster yang wajib dibaca sebelum masuk ruang obrolan, sebagai pengingat cara bergaul dan berbagi.'},
    {to:'/berita',t:'Berita',d:'Temukan kabar terbaru dan cerita dari kegiatan teman-teman di Mataram.'},
    {to:'/kegiatan',t:'Agenda Kegiatan',d:'Kabar kegiatan dipublikasikan di satu tempat agar tidak ada yang terlewat.'}
  ];
  main.append(h('section',{class:'sec cream'},
    h('div',{class:'wrap'},
      h('div',{class:'sec-head'},
        h('span',{class:'eyebrow'},'Isi Ruang'),
        h('h2',{},'Jelajahi ruang ini'),
        h('p',{},'Enam hal yang bisa kamu pakai di Ruang Forum OSIS.')),
      h('div',{class:'about__grid'},...cards.map(c=>h('a',{class:'about-card',href:c.to},h('b',{},c.t,ico('arrow')),h('p',{},c.d)))))));
  MOTION.reveal(main);
}

// ---------- Forum publik ----------
function forumPage(){
  document.title='Forum Diskusi · '+A.brand.name
  if(me&&gateOk)return shell(pub)
  const{main}=publicShell({active:'/forum'});
  document.title='Forum Diskusi · '+A.brand.name;

  main.append(pageTop({crumb:'Forum Diskusi',eyebrow:'Ruang Obrolan',title:'Forum diskusi',
    text:'Siapa pun dapat membaca cerita di sini. Masuk sebagai siswa untuk ikut berdiskusi.'}));

  const body=h('div',{class:'wrap'});
  main.append(h('section',{class:'sec',style:'padding-top:22px'},body));

  if(!isAdmin)body.append(h('div',{class:'chat-note'},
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

          h('span',{class:'dotsep'}),h('time',{datetime:m.createdAt||''},timeAgo(m.createdAt))),
        h('div',{class:'bub'},readable(m.body,420))));
    });
    MOTION.stagger([...pre.querySelectorAll('.m')],.05);
  }).catch(e=>pre.replaceChildren(retryBlock(e)));
  MOTION.reveal(main);
}
