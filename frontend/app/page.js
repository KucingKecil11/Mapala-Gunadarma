'use client';
import {useEffect} from 'react';import {useRouter} from 'next/navigation';import {getUser} from '@/lib/api';
export default function Home(){const r=useRouter();useEffect(()=>{const u=getUser();r.replace(!u?'/login':u.role==='admin'?'/admin':'/katalog')},[r]);return null}
