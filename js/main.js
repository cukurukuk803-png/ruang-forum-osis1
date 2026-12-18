'use strict';
// Peta rute. who: guest = hanya belum login, gate = poster wajib, profile = butuh profil siswa,
// user = siapa pun yang sudah masuk, admin = khusus admin. Rute publik ditangani renderPublicRoute().
const ROUTES={
  '/signin':{t:'Sign in',who:'guest',run:()=>authPage('signin')},
  '/login':{t:'Login',who:'guest',run:()=>authPage('login')},
  '/poster-wajib':{t:'Poster wajib',who:'gate',run:gatePage},
  '/home':{t:'Beranda',who:'user',run:()=>shell(isAdmin?dashboardAdmin:dashboardUser)},
  '/chat':{t:'Obrolan Publik',who:'profile',run:()=>shell(pub)},
  '/private':{t:'Pesan Privat',who:'profile',run:()=>shell(priv)},
  '/ai':{t:'Asisten AI',who:'profile',run:()=>shell(ai)},
  '/profile':{t:'Profil',who:'user',run:()=>shell(profile)},
  '/admin':{t:'Admin',who:'admin',run:()=>shell(admin)}
};
MOTION.init();
initLinkInterception();
addEventListener('popstate',route);
boot();
