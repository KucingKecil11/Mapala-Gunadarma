export const fmt=d=>d?String(d).slice(0,10):'-';
export const rp=n=>'Rp '+Number(n||0).toLocaleString('id-ID');
export const alat=l=>(l.alat||[]).map(a=>`${a.nama} ×${a.qty}`).join(', ');
export const getCart=()=>{try{return JSON.parse(localStorage.getItem('cart')||'{}')}catch{return{}}};
export const setCart=c=>localStorage.setItem('cart',JSON.stringify(c));
export const tgl=d=>d?new Date(String(d).slice(0,10)+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}):'-';
export const selisih=(a,b)=>Math.round((new Date(String(b).slice(0,10))-new Date(String(a).slice(0,10)))/864e5);
export const hariIni=()=>new Date().toISOString().slice(0,10);
export const telat=l=>l.status==='dipinjam'?Math.max(0,selisih(l.tgl_kembali,hariIni())):0;
