// API_BASE kosong => data contoh (mock) disimpan di localStorage. Isi NEXT_PUBLIC_API_BASE untuk memakai backend asli.
export const API_BASE=process.env.NEXT_PUBLIC_API_BASE||'';
export const MOCK=!API_BASE;
const ls=()=>typeof window!=='undefined'?window.localStorage:null;
export const getUser=()=>{try{return JSON.parse(ls()?.getItem('u')||'null')}catch{return null}};
export const setSession=(t,u)=>{ls().setItem('t',t);ls().setItem('u',JSON.stringify(u))};
export const logout=()=>{ls().clear();window.location.href='/login'};
export const resetMock=()=>{ls().removeItem('db');logout()};
export async function api(p,m='GET',b){
 if(MOCK)return mock(p,m,b);
 const r=await fetch(API_BASE+'/api'+p,{method:m,headers:{'Content-Type':'application/json',Authorization:'Bearer '+(ls().getItem('t')||'')},body:b?JSON.stringify(b):undefined});
 const j=await r.json().catch(()=>({}));if(!r.ok){if(r.status===401)logout();throw new Error(j.error||'Gagal')}return j}
/* ---------- MOCK ---------- */
const today=()=>new Date().toISOString().slice(0,10),dd=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10),E=s=>new Error(s);
const seed=()=>({seq:2,users:[{id:1,nama:'Bramantyo',email:'admin@mapala.ac.id',password:'Admin12345!',role:'admin',status:'aktif',instansi:'UKM Mapala Gunadarma'},{id:2,nama:'Rian Dwi Pratama',alias:'Elang Rimba',no_reg:'51421098',email:'demo@mapala.ac.id',password:'demo12345',role:'member',status:'aktif',instansi:'UKM Mapala Gunadarma'}],
 items:[{id:1,kode:'MP-TEN-001',nama:'Tenda Dome 4P',kategori:'Tenda & Shelter',total:10,rusak:0,rak:'A-1'},{id:2,kode:'MP-CAR-012',nama:'Carrier 60L Eiger Rhinos',kategori:'Carrier & Ransel',total:8,rusak:0,rak:'B-1'},{id:3,kode:'MP-ROP-003',nama:'Tali Karmantel Statis 50m',kategori:'Panjat Tebing',total:4,rusak:1,rak:'C-1'},{id:4,kode:'MP-CKM-008',nama:'Nesting DS-308 Cookset',kategori:'Masak & Perangkat',total:12,rusak:0,rak:'D-1'}],
 loans:[{id:1,kode:'REQ-2026-001',user_id:2,tujuan:'Latihan Navigasi Gn. Slamet',lokasi:'Bambangan',tgl_pinjam:dd(-5),tgl_kembali:dd(-1),status:'dipinjam',denda:0,items:[{item_id:1,qty:2},{item_id:2,qty:2}]},{id:2,kode:'REQ-2026-002',user_id:2,tujuan:'Rock Climbing Tebing Citatah',lokasi:'Citatah',tgl_pinjam:dd(2),tgl_kembali:dd(4),status:'menunggu',denda:0,items:[{item_id:3,qty:1}]}],ext:[]});
const mock=(p,m,b)=>new Promise((ok,no)=>setTimeout(()=>{try{const D=JSON.parse(ls().getItem('db')||'null')||seed(),r=mk(D,p,m,b);ls().setItem('db',JSON.stringify(D));ok(r)}catch(e){no(e)}},100));
function mk(D,p,m,b){const U=getUser(),isA=U?.role==='admin',id=+(p.split('/')[2]||0),
 iv=i=>{const d=D.loans.filter(l=>l.status==='dipinjam').reduce((s,l)=>s+(l.items.find(x=>x.item_id===i.id)?.qty||0),0);return{...i,dipinjam:d,tersedia:i.total-i.rusak-d}},
 lv=l=>{const u=D.users.find(x=>x.id===l.user_id)||{};return{...l,peminjam:u.nama,no_reg:u.no_reg,instansi:u.instansi,terlambat:l.status==='dipinjam'&&l.tgl_kembali<today(),
  alat:l.items.map(x=>({item_id:x.item_id,nama:D.items.find(i=>i.id===x.item_id).nama,qty:x.qty,kondisi:x.kondisi})),perpanjangan:D.ext.filter(e=>e.loan_id===l.id&&e.status==='menunggu')}};
 if(p==='/login'){const u=D.users.find(x=>x.email===b.email);if(!u||u.password!==b.password)throw E('Email atau kata sandi salah');if(u.status==='suspend')throw E('Akun disuspend');return{token:'mock',user:{id:u.id,nama:u.nama,role:u.role}}}
 if(p==='/register'){if(!b.nama||!b.email||(b.password||'').length<8)throw E('Nama, email, dan kata sandi (min 8) wajib');if(D.users.some(x=>x.email===b.email))throw E('Email sudah terdaftar');
  const u={...b,id:Date.now(),role:'member',status:'aktif'};D.users.push(u);return{token:'mock',user:{id:u.id,nama:u.nama,role:'member'}}}
 if(p==='/items'&&m==='GET')return D.items.map(iv);
 if(p==='/items'&&m==='POST'){const i={...b,id:Date.now(),rusak:0};D.items.push(i);return i}
 if(p.startsWith('/items/')&&m==='DELETE'){D.items=D.items.filter(i=>i.id!==id);return{ok:1}}
 if(p==='/loans'&&m==='GET')return D.loans.filter(l=>isA||l.user_id===U.id).map(lv).reverse();
 if(p==='/loans'&&m==='POST'){if(!b.items?.length||!b.tgl_pinjam||b.tgl_kembali<b.tgl_pinjam)throw E('Alat/tanggal tidak valid');
  for(const it of b.items){const r=iv(D.items.find(i=>i.id===it.item_id));if(r.tersedia<it.qty)throw E(`Stok ${r.nama} tidak cukup (tersedia ${r.tersedia})`)}
  const l={id:Date.now(),kode:`REQ-${new Date().getFullYear()}-${String(++D.seq).padStart(3,'0')}`,user_id:U.id,tujuan:b.tujuan,lokasi:b.lokasi,tgl_pinjam:b.tgl_pinjam,tgl_kembali:b.tgl_kembali,status:'menunggu',denda:0,items:b.items};D.loans.push(l);return l}
 if(p.startsWith('/loans')&&/\/decision$/.test(p)){const l=D.loans.find(x=>x.id===id);l.status=b.action==='approve'?'dipinjam':'ditolak';return l}
 if(/\/return$/.test(p)){const l=D.loans.find(x=>x.id===id);b.items.forEach(r=>{const li=l.items.find(x=>x.item_id===r.item_id),it=D.items.find(i=>i.id===r.item_id);li.kondisi=r.kondisi;if(r.kondisi==='rusak')it.rusak+=li.qty;if(r.kondisi==='hilang')it.total-=li.qty});
  l.status='selesai';l.denda=Math.max(0,Math.round((new Date(today())-new Date(l.tgl_kembali))/864e5))*15000;return l}
 if(/\/extend$/.test(p)){const e={id:Date.now(),loan_id:id,tgl_baru:b.tgl_baru,alasan:b.alasan,status:'menunggu'};D.ext.push(e);return e}
 if(p.startsWith('/extensions/')){const e=D.ext.find(x=>x.id===id),ok=b.action==='approve';e.status=ok?'disetujui':'ditolak';if(ok)D.loans.find(l=>l.id===e.loan_id).tgl_kembali=e.tgl_baru;return e}
 if(p==='/stats')return{menunggu:D.loans.filter(l=>l.status==='menunggu').length,dipinjam:D.loans.filter(l=>l.status==='dipinjam').length,terlambat:D.loans.filter(l=>l.status==='dipinjam'&&l.tgl_kembali<today()).length,total_loans:D.loans.length,total_alat:D.items.reduce((s,i)=>s+i.total,0),total_denda:D.loans.reduce((s,l)=>s+l.denda,0),perpanjangan:D.ext.filter(e=>e.status==='menunggu').length};
 if(p==='/users')return D.users;
 if(p.startsWith('/users/')){D.users.find(u=>u.id===id).status=b.status;return{ok:1}}
 throw E('Endpoint tidak dikenal: '+p)}
