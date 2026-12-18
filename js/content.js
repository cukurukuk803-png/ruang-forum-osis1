'use strict';
/* ==========================================================================
   Lapisan data konten — berita & agenda.
   Sumber: tabel PostgreSQL (kalau sudah dibuat) dengan fallback berkas JSON statis.
   Menambah berita TIDAK PERLU mengubah komponen UI.
   Status: 'draft' tidak pernah ditampilkan sebagai berita sungguhan.
   ========================================================================== */

const CONTENT=(()=>{
  const cache={news:null,agenda:null};

  async function getJSON(url){
    const r=await fetch(url,{headers:{accept:'application/json'}});
    if(!r.ok)throw new Error('HTTP '+r.status);
    const t=await r.text();
    try{return JSON.parse(t)}catch{throw new Error('JSON tidak valid')}
  }

  const arr=v=>Array.isArray(v)?v:(Array.isArray(v?.items)?v.items:(Array.isArray(v?.data)?v.data:[]));

  const normNews=(r,i)=>({
    id:String(r.id??('berita-'+(i+1))),
    slug:r.slug||slugify(r.title)||('berita-'+(i+1)),
    title:r.title||'',
    excerpt:r.excerpt||'',
    body:Array.isArray(r.body)?r.body:(r.body?String(r.body).split(/\n{2,}/).filter(Boolean):[]),
    image:r.image||A.newsPhotos(i+1),
    publishedAt:r.publishedAt||r.published_at||null,
    category:r.category||'Kegiatan',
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

  async function fromTable(table,orderCol,asc=false){
    return read(table)
  }
  async function news(opts={}){
    let rows=[],from='lokal';
    try{
      rows=await fromTable(A.news.table,'published_at');
      from='API';
    }catch(e){
      try{
        const j=await getJSON(A.news.file);
        rows=arr(j);from='lokal';
      }catch(e2){rows=[]}
    }
    const all=rows.map(normNews);
    const published=all.filter(n=>n.status==='published');
    const drafts=all.filter(n=>n.status!=='published');
    published.sort((a,b)=>String(b.publishedAt||'').localeCompare(String(a.publishedAt||'')));
    const out={published,drafts,source:from};
    cache.news=out;
    return out;
  }

  async function agenda(opts={}){
    let rows=[],from='lokal';
    try{
      rows=await fromTable(A.agenda.table,'starts_at',true);
      from='API';
    }catch(e){
      try{
        const j=await getJSON(A.agenda.file);
        rows=arr(j);from='lokal';
      }catch(e2){rows=[]}
    }
    const all=rows.map(normEvent);
    const published=all.filter(n=>n.status==='published');
    const drafts=all.filter(n=>n.status!=='published');
    published.sort((a,b)=>String(a.startsAt||'').localeCompare(String(b.startsAt||'')));
    const out={published,drafts,source:from};
    cache.agenda=out;
    return out;
  }

  async function newsBySlug(slug){
    const{published,drafts}=await news();
    return published.find(n=>n.slug===slug)||drafts.find(n=>n.slug===slug)||null;
  }

  // Obrolan publik — data nyata dari tabel public_messages.
  const mapMsg=m=>({
    id:String(m.id),
    body:m.body,
    author:m.is_anon?'Anonim':(m.author_name||'Siswa'),
    cls:m.is_anon?'':(m.author_class||''),
    isAnon:!!m.is_anon,
    createdAt:m.created_at
  });
  async function forumHighlights(limit=4){
    try{return (await read('feed')).slice(0,limit).map(mapMsg)}catch{return []}
  }
  return{news,agenda,newsBySlug,forumHighlights,getJSON};
})();
