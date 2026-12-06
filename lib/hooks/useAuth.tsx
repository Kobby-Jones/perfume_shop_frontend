'use client';
import { createContext, useContext, useState, useEffect, useCallback, ReactNode, useRef } from 'react';
import { apiFetch, getToken, setToken, removeToken, ApiError } from '@/lib/api/httpClient';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
interface User { id:number; name:string; email?:string|null; phoneNumber?:string|null; role:'user'|'admin'|'staff'; createdAt?:string; }
interface AuthContextType { isLoggedIn:boolean; user:User|null; isLoading:boolean; login:(email:string,password:string)=>Promise<User>; register:(name:string,email:string)=>Promise<void>; logout:()=>Promise<boolean>; clearSession:()=>void; refetchUser:()=>Promise<void>; }
const AuthContext = createContext<AuthContextType|undefined>(undefined);
export function AuthProvider({children}:{children:ReactNode}) {
 const [user,setUser]=useState<User|null>(null); const [isLoading,setLoading]=useState(true);
 const queryClient=useQueryClient(); const generation=useRef(0);
 const clearSession=useCallback(()=>{ generation.current++; removeToken(); setUser(null); setLoading(false); void queryClient.cancelQueries(); queryClient.clear(); },[queryClient]);
 const refetchUser=useCallback(async()=>{ const current=generation.current; const token=getToken(); if(!token){ if(current===generation.current){setUser(null);setLoading(false);} return; }
 try { const data=await apiFetch('/auth/me'); if(current===generation.current && token===getToken()) setUser(data.user); }
 catch(e){ if(current===generation.current){ if(e instanceof ApiError && e.statusCode===401) clearSession(); else {setUser(null); toast.error('Unable to validate your session. Please sign in again.');} } }
 finally {if(current===generation.current)setLoading(false);} },[clearSession]);
 useEffect(()=>{void refetchUser(); const invalid=()=>clearSession(); const focus=()=>{if(getToken())void refetchUser();}; window.addEventListener('scenthaven:session-invalid',invalid);window.addEventListener('focus',focus); const timer=setInterval(focus,60000); return()=>{window.removeEventListener('scenthaven:session-invalid',invalid);window.removeEventListener('focus',focus);clearInterval(timer);};},[refetchUser,clearSession]);
 const login=async(email:string,password:string)=>{ const data=await apiFetch('/auth/login',{method:'POST',body:JSON.stringify({email:email.trim().toLowerCase(),password})}); if(!data.token||!data.user)throw new Error('Invalid login response.'); generation.current++; await queryClient.cancelQueries();queryClient.clear();setToken(data.token);setUser(data.user);setLoading(false);return data.user as User;};
 const register=async(name:string,email:string)=>{await apiFetch('/auth/register',{method:'POST',body:JSON.stringify({name:name.trim(),email:email.trim().toLowerCase()})});};
 const logout=async()=>{try{if(getToken())await apiFetch('/auth/logout',{method:'POST'});clearSession();toast.success('Signed out.');return true;}catch(e){if(e instanceof ApiError&&e.statusCode===401){clearSession();return true;}toast.error('Sign-out could not be confirmed. Please retry.');return false;}};
 return <AuthContext.Provider value={{user,isLoggedIn:!!user,isLoading,login,register,logout,clearSession,refetchUser}}>{children}</AuthContext.Provider>;
}
export function useAuth(){const context=useContext(AuthContext);if(!context)throw new Error('useAuth must be used within AuthProvider');return context;}
