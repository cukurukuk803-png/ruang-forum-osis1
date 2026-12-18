'use strict';
/* ==========================================================================
   Lapisan data konten — berita & agenda.
   Sumber: tabel PostgreSQL melalui API.
   Menambah berita TIDAK PERLU mengubah komponen UI.
   Status: 'draft' tidak pernah ditampilkan sebagai berita sungguhan.
   ========================================================================== */

const CONTENT=(()=>{


  const normNews=(r,i)=>({
    id:String(r.id??('berita-'+(i+1))),
    slug:r.slug||slugify(r.title)||('berita-'+(i+1)),
    title:r.title||'',
    excerpt:r.excerpt||'',
    body:Array.isArray(r.body)?r.body:(r.body?String(r.body).split(/\r?\n+/).filter(Boolean):[]),
    image:r.image||A.newsPhotos(i+1),
    publishedAt:r.publishedAt||r.published_at||null,
    category:r.category||'Berita',
    status:r.status||'published',
    source:r.source||'lokal'
  });

  const normEvent=(r,i)=>({
    id:String(r.id??('agenda-'+(i+1))),
    title:r.title||'',
    description:r.description||'',
    category:r.category||'Kegiatan',
    startsAt:r.startsAt||r.starts_at||null,
    endsAt:r.endsAt||r.ends_at||null,
    location:r.location||'',
    status:r.status||'published',
    source:r.source||'lokal'
  });

  async function news(){
    return {published:(await read(A.news.table)).map(normNews)}
  }
  async function agenda(){
    return {published:(await read(A.agenda.table)).map(normEvent)}
  }
  async function newsBySlug(slug){
    const item=await read(A.news.table+'/'+encodeURIComponent(slug))
    return item?normNews(item,0):null
  }

  const mapMsg=m=>({
    id:String(m.id),
    body:m.body,
    author:m.is_anon?'Anonim':(m.author_name||'Siswa'),
    cls:m.is_anon?'':(m.author_class||''),
    isAnon:!!m.is_anon,
    createdAt:m.created_at
  });
  async function forumHighlights(limit=4){
    return (await read('feed')).slice(0,limit).map(mapMsg)
  }
  return{news,agenda,newsBySlug,forumHighlights};
})();
