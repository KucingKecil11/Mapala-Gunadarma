'use client';
import {useState} from 'react';
// >>> LETAK LOGO: taruh file di  public/logo.png  (otomatis tampil di sidebar & halaman login)
export default function Logo({size=36}){const[err,setErr]=useState(false);
 return err?<div style={{width:size,height:size}} className="grid place-items-center rounded-lg bg-amber-400 text-lg">⛰</div>
 :<img src="/logo.png" alt="Logo Mapala" width={size} height={size} onError={()=>setErr(true)} className="object-contain"/>}
