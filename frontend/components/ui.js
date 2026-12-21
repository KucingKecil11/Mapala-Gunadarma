'use client';
import {useState} from 'react';
export const inp='w-full rounded-xl border border-violet-100 bg-brand-bg px-3 py-2.5 text-sm outline-none focus:border-brand';
const V={primary:'bg-brand text-white hover:opacity-90',soft:'bg-brand-soft text-brand hover:bg-violet-200',ok:'bg-green-600 text-white',bad:'bg-red-600 text-white',warn:'bg-amber-400 text-amber-950',ghost:'border border-gray-200 bg-white text-gray-700'};
export const Btn=({v='primary',className='',...p})=><button {...p} className={`rounded-xl px-4 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${V[v]} ${className}`}/>;
export const Card=({children,className=''})=><div className={`rounded-2xl border border-violet-100/60 bg-white p-5 shadow-sm ${className}`}>{children}</div>;
const T={violet:'bg-brand-soft text-brand',amber:'bg-amber-100 text-amber-700',red:'bg-red-100 text-red-600',green:'bg-green-100 text-green-700',gray:'bg-gray-100 text-gray-600'};
export const Pill=({tone='violet',children,className=''})=><span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${T[tone]} ${className}`}>{children}</span>;
const BT={menunggu:'amber',dipinjam:'violet',selesai:'green',ditolak:'red',terlambat:'red',suspend:'red',aktif:'green'};
export const Badge=({s,children})=><Pill tone={BT[s]||'gray'}>{children||s}</Pill>;
export const LoanBadge=({l})=>l.terlambat?<Badge s="terlambat">Terlambat</Badge>:<Badge s={l.status}/>;
export const StatCard=({icon,label,value,unit,sub,tone='violet'})=><Card className={tone==='red'?'bg-red-50/60':''}>
 <div className={`mb-3 grid h-9 w-9 place-items-center rounded-xl ${T[tone]}`}>{icon}</div><div className="text-[11px] font-bold uppercase tracking-wide text-gray-500">{label}</div>
 <div className="text-3xl font-extrabold">{value}<span className="ml-1 text-sm font-semibold">{unit}</span></div>{sub&&<div className="mt-1 text-xs text-gray-500">{sub}</div>}</Card>;
export const Bar=({v,max,color='bg-brand'})=><div className="h-2 w-full overflow-hidden rounded-full bg-violet-100"><div className={`h-full ${color}`} style={{width:`${max?Math.min(100,100*v/max):0}%`}}/></div>;
export const PageHead=({pill,title,sub,actions,aside})=><Card className="mb-5 flex flex-wrap items-start justify-between gap-4 bg-gradient-to-r from-white to-violet-50">
 <div className="max-w-2xl">{pill&&<div className="mb-2">{pill}</div>}<h1 className="text-3xl font-extrabold leading-tight">{title}</h1><p className="mt-1 text-gray-600">{sub}</p></div>
 <div className="flex flex-wrap gap-2 no-print">{actions}{aside}</div></Card>;
export const Field=({label,className='',...p})=><label className={`block text-[11px] font-bold uppercase tracking-wide text-gray-500 ${className}`}>{label}<input {...p} className={`${inp} mt-1 normal-case tracking-normal font-normal`}/></label>;
export const Table=({head,children})=><div className="overflow-x-auto"><table className="w-full text-left"><thead><tr>{head.map(h=><th key={h} className="whitespace-nowrap p-3 text-[11px] font-bold uppercase tracking-wide text-gray-500">{h}</th>)}</tr></thead><tbody className="[&_td]:border-t [&_td]:border-violet-50 [&_td]:p-3 [&_td]:align-top">{children}</tbody></table></div>;
export const Modal=({open,onClose,title,children})=>!open?null:<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4" onClick={onClose}><div className="max-h-[90vh] w-full max-w-xl overflow-auto rounded-2xl bg-white p-6 shadow-2xl" onClick={e=>e.stopPropagation()}><div className="mb-4 flex items-start justify-between gap-3"><h3 className="text-lg font-extrabold">{title}</h3><button onClick={onClose} className="text-gray-400">✕</button></div>{children}</div></div>;
const EMO={'Tenda & Shelter':'⛺','Carrier & Ransel':'🎒','Panjat Tebing':'🧗','Masak & Perangkat':'🍳'};
// >>> FOTO ALAT (opsional): taruh di public/alat/<KODE>.jpg, mis. public/alat/MP-TEN-001.jpg
export function AlatImg({kode,kategori,className=''}){const[err,setErr]=useState(false);
 return <div className={`relative grid place-items-center bg-gradient-to-br from-violet-200 to-amber-100 text-5xl ${className}`}>{EMO[kategori]||'🏕️'}{!err&&<img src={`/alat/${kode}.jpg`} alt={kode} onError={()=>setErr(true)} className="absolute inset-0 h-full w-full object-cover"/>}</div>}
