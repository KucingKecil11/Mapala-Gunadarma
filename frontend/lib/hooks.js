'use client';
import {useEffect,useState,useCallback} from 'react';import {useRouter} from 'next/navigation';import {api,getUser} from '@/lib/api';
export function useUser(role){const r=useRouter(),[u,setU]=useState(null);
 useEffect(()=>{const x=getUser();if(!x||(role&&x.role!==role))r.replace('/login');else setU(x)},[r,role]);return u}
export function useData(path){const[d,setD]=useState(null),[e,setE]=useState('');
 const load=useCallback(()=>api(path).then(setD).catch(x=>setE(x.message)),[path]);useEffect(()=>{load()},[load]);return{d,e,load}}
export const act=async(fn,after)=>{try{await fn();after&&after()}catch(e){alert(e.message)}};
