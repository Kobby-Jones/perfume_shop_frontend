'use client';
import { useState, FormEvent, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { apiFetch } from '@/lib/api/httpClient';
import { useAuth } from '@/lib/hooks/useAuth';
type Mode='register'|'verify'|'forgot'|'reset';
const titles={register:'Create your account',verify:'Verify your email',forgot:'Forgot your password?',reset:'Set a new password'};
export function EmailFlowForm({mode}:{mode:Mode}){
 const [name,setName]=useState('');const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [confirm,setConfirm]=useState('');const [token,setToken]=useState('');const [ready,setReady]=useState(false);const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');const [error,setError]=useState('');const [sent,setSent]=useState(false);const [cooldown,setCooldown]=useState(0);const router=useRouter();const {clearSession}=useAuth();
 const usesToken=mode==='verify'||mode==='reset';
 const captured=useRef(false);
 useEffect(()=>{if(usesToken&&!captured.current){captured.current=true;const url=new URL(window.location.href);setToken(url.searchParams.get('token')||'');url.searchParams.delete('token');window.history.replaceState(window.history.state,'',url.pathname+url.search+url.hash);}setReady(true);},[usesToken]);
 useEffect(()=>{if(cooldown<=0)return;const id=setTimeout(()=>setCooldown(c=>Math.max(0,c-1)),1000);return()=>clearTimeout(id);},[cooldown]);
 const send=async(resend=false)=>{setError('');setMessage('');setBusy(true);try{
 if(usesToken){if(!/^[a-f0-9]{64}$/.test(token))throw new Error('Invalid or missing link. Request a fresh email.');if(password.length<12||new TextEncoder().encode(password).length>72)throw new Error('Use at least 12 characters and no more than 72 UTF-8 bytes.');if(password!==confirm)throw new Error('Passwords do not match.');}
 const endpoint=mode==='register'?(resend?'/auth/resend-verification':'/auth/register'):mode==='forgot'?'/auth/forgot-password':mode==='verify'?'/auth/verify-email':'/auth/reset-password';
 const normalized=email.trim().toLowerCase();const body=mode==='register'?(resend?{email:normalized}:{name:name.trim(),email:normalized}):mode==='forgot'?{email:normalized}:mode==='verify'?{token,name:name.trim(),password}:{token,password};
 const data=await apiFetch(endpoint,{method:'POST',body:JSON.stringify(body)});
 if(usesToken){setPassword('');setConfirm('');setToken('');if(mode==='reset')clearSession();setSent(true);setMessage(data.message||'Success. You may now sign in.');}else{setSent(true);setCooldown(60);setMessage(data.message||'If eligible, an email will be sent. Check your inbox and spam folder.');}
 }catch(e){setError(e instanceof Error?e.message:'Request failed. Please try again.');}finally{setBusy(false);}};
 const onSubmit=(e:FormEvent)=>{e.preventDefault();if(!busy)void send();};
 return <AuthLayout title={titles[mode]}><div className="space-y-4">
 {message&&<p role="status" className="rounded-md border p-3 text-sm">{message}</p>}{error&&<p role="alert" className="rounded-md border border-red-300 p-3 text-sm text-red-700">{error}</p>}
 {usesToken&&sent?<Button className="w-full" onClick={()=>router.replace('/account/auth/login')}>Sign in</Button>:<form onSubmit={onSubmit} className="space-y-4">
 {(mode==='register'||mode==='verify')&&<div><label htmlFor="auth-name" className="text-sm font-medium">Full name</label><Input id="auth-name" autoComplete="name" value={name} onChange={e=>setName(e.target.value)} required minLength={2} maxLength={100} disabled={busy||sent}/></div>}
 {!usesToken&&<div><label htmlFor="auth-email" className="text-sm font-medium">Email address</label><Input id="auth-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} disabled={busy||sent}/></div>}
 {usesToken&&<><div><label htmlFor="auth-password" className="text-sm font-medium">New password</label><Input id="auth-password" type="password" autoComplete="new-password" minLength={12} maxLength={72} required value={password} onChange={e=>setPassword(e.target.value)} disabled={busy}/><p className="text-xs text-muted-foreground">At least 12 characters, maximum 72 UTF-8 bytes.</p></div><div><label htmlFor="auth-confirm" className="text-sm font-medium">Confirm password</label><Input id="auth-confirm" type="password" autoComplete="new-password" required value={confirm} onChange={e=>setConfirm(e.target.value)} disabled={busy}/></div></>}
 {mode==='register'&&!sent&&<p className="text-sm text-muted-foreground">You will set your password after verifying your email.</p>}
 {usesToken&&ready&&!token&&<p role="alert" className="text-sm text-red-700">This link is missing or invalid. Request a fresh link below.</p>}
 {!sent&&<Button className="w-full" type="submit" disabled={busy||!ready||(usesToken&&!token)}>{busy?'Please wait…':mode==='register'?'Send verification email':mode==='forgot'?'Send recovery email':mode==='verify'?'Verify and set password':'Reset password'}</Button>}
 {!usesToken&&sent&&<><Button type="button" className="w-full" variant="outline" disabled={busy||cooldown>0} onClick={()=>void send(mode==='register')}>{cooldown>0?`Resend in ${cooldown}s`:'Resend email'}</Button><Button type="button" variant="ghost" onClick={()=>{setSent(false);setMessage('');setError('');}}>Use another email</Button></>}
 </form>}
 {mode==='verify'&&!sent&&<Link href="/account/auth/register" className="text-sm underline">Request a fresh verification link</Link>}{mode==='reset'&&!sent&&<Link href="/account/auth/forgot-password" className="text-sm underline">Request a fresh recovery link</Link>}
 <p className="text-center text-sm"><Link href="/account/auth/login" className="text-primary underline">Back to sign in</Link></p>
 </div></AuthLayout>;
}
