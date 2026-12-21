'use client';
import Link from 'next/link';import {usePathname} from 'next/navigation';import {useUser,useData} from '@/lib/hooks';import {logout,resetMock,MOCK} from '@/lib/api';import Logo from '@/components/Logo';
const MEM=[['OPERASIONAL',[['/katalog','🗂️','Daftar Alat & Stok'],['/pinjam','📝','Form Pinjam Alat'],['/status','🕘','Status & Riwayat Saya']]],['PUSAT INFORMASI',[['#','📖','Panduan & Syarat'],['#','🎧','Bantuan & Kontak']]]];
const ADM=(s)=>[['UTAMA',[['/admin','▦','Beranda Admin'],['/admin/verifikasi','☑️','Verifikasi Pinjaman',s?.menunggu?`${s.menunggu} Baru`:''],['/admin/verifikasi?tab=ext','⏳','Verifikasi Perpanjangan',s?.perpanjangan||'']]],
 ['MANAJEMEN OPERASIONAL',[['/admin/alat','📦','Kelola Data Alat'],['/admin/pengembalian','➕','Catat Pengembalian'],['/admin/riwayat','🕘','Riwayat Peminjaman']]],['LAPORAN & PENGATURAN',[['/admin/laporan','📊','Laporan & Statistik'],['/admin/akun','👥','Kelola Akun Pengguna']]]];
const Item=({h,i,n,b,on,admin})=><Link href={h} className={`mb-1 flex items-center gap-2 rounded-xl px-3 py-2.5 text-[13px] font-semibold ${on?(admin?'bg-white/20 text-white':'bg-brand text-white'):(admin?'text-violet-100 hover:bg-white/10':'text-gray-600 hover:bg-brand-soft')}`}><span>{i}</span><span className="flex-1">{n}</span>{b!==''&&b!==undefined&&<span className="rounded-full bg-amber-400 px-2 text-[10px] font-extrabold text-amber-950">{b}</span>}</Link>;
function AdminSide({path}){const{d:s}=useData('/stats');
 return <aside className="flex flex-col bg-brand-side text-white md:fixed md:inset-y-0 md:w-60">
  <div className="flex items-center gap-2 bg-brand-dark p-4"><Logo/><div className="text-sm font-extrabold leading-tight">MAPALA LOGISTIK<div className="text-[11px] font-medium opacity-70">Univ. Gunadarma</div></div></div>
  <div className="mx-3 mt-3 rounded-lg bg-white/10 px-3 py-1.5 text-xs">● Sekretariat Kampus E</div>
  <nav className="flex-1 overflow-auto p-3">{ADM(s).map(([t,l])=><div key={t}><div className="mb-1 mt-4 px-2 text-[10px] font-bold tracking-widest text-violet-300">{t}</div>{l.map(([h,i,n,b])=><Item key={n} h={h} i={i} n={n} b={b} on={path===h.split('?')[0]&&!h.includes('?')} admin/>)}</div>)}</nav>
  <div className="p-3"><div className="mb-2 flex justify-between text-[10px] font-bold"><span>v2.4.0-admin</span><span className="text-amber-300">ONLINE</span></div><button onClick={logout} className="w-full rounded-xl bg-brand py-2.5 text-xs font-bold ring-1 ring-white/30">⇄ Switch ke Portal</button>
  {MOCK&&<button onClick={resetMock} className="mt-2 w-full text-[11px] text-violet-300">↺ Reset data contoh</button>}</div></aside>}
function MemberSide({path}){return <aside className="flex flex-col border-r border-violet-100 bg-white md:fixed md:inset-y-0 md:w-60">
  <div className="flex items-center gap-2 p-4"><Logo/><div className="text-sm font-extrabold leading-tight text-brand-dark">MAPALA LOGISTIK<div className="text-[11px] font-semibold text-gray-500">Universitas Gunadarma</div></div></div>
  <nav className="flex-1 p-3">{MEM.map(([t,l])=><div key={t}><div className="mb-1 mt-3 px-2 text-[10px] font-bold tracking-widest text-gray-400">{t}</div>{l.map(([h,i,n])=><Item key={n} h={h} i={i} n={n} on={path===h}/>)}</div>)}</nav>
  <div className="m-3 rounded-xl bg-brand-soft p-3 text-xs"><div className="font-extrabold text-amber-600">STATUS GUDANG ●</div>Sekretariat Gunadarma Kampus E buka pkl 09.00 - 17.00 WIB.</div>
  <button onClick={logout} className="mx-3 mb-3 text-left text-xs text-gray-400">⏻ Keluar</button>
  {MOCK&&<button onClick={resetMock} className="mx-3 mb-3 text-left text-[11px] text-gray-400">↺ Reset data contoh</button>}</aside>}
export default function Shell({role,children}){const u=useUser(role),path=usePathname();if(!u)return null;const adm=u.role==='admin';
 return <div className="min-h-screen md:flex">{adm?<AdminSide path={path}/>:<MemberSide path={path}/>}
  <div className="flex min-h-screen flex-1 flex-col md:ml-60"><header className="flex items-center justify-between gap-3 border-b border-violet-100 bg-white px-5 py-3">
   <input placeholder={adm?'Cari kode alat, nama barang, peminjam, atau ID tiket...':'Cari tenda dome, carrier, webbing, carabiner...'} className="w-full max-w-md rounded-xl bg-brand-soft px-4 py-2.5 text-sm outline-none"/>
   <div className="flex items-center gap-2 whitespace-nowrap"><div className="text-right leading-tight"><div className="font-bold">{u.nama}</div><div className="text-[11px] text-gray-500">{adm?'Sie Logistik':'Anggota Muda'}</div></div><div className="grid h-9 w-9 place-items-center rounded-full bg-brand font-bold text-white">{(u.nama||'?')[0]}</div></div></header>
  <main className="flex-1 p-5">{children}</main>
  <footer className="flex justify-between px-5 py-4 text-xs text-gray-500"><span>© 2024 MAPALA Universitas Gunadarma • Divisi Inventaris &amp; Perlengkapan</span><span>v2.4.0-depok</span></footer></div></div>}
