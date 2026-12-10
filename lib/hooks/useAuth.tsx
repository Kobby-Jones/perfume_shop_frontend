'use client';
import { createContext, useContext, useState, useEffect, useCallback, ReactNode, useRef } from 'react';
import { apiFetch, advanceSessionEpoch, clearLegacyStorage, ApiError } from '@/lib/api/httpClient';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
interface User { id:number; name:string; email?:string|null; phoneNumber?:string|null; role:'user'|'admin'|'staff'; createdAt?:string; }
interface AuthContextType { isLoggedIn:boolean; user:User|null; isLoading:boolean; login:(email:string,password:string)=>Promise<User>; register:(name:string,email:string)=>Promise<void>; logout:()=>Promise<boolean>; clearSession:()=>void; refetchUser:()=>Promise<void>; }
const AuthContext = createContext<AuthContextType|undefined>(undefined);
const SYNC_KEY = 'scenthaven:session-changed';
const announce = () => { if(typeof window !== 'undefined') localStorage.setItem(SYNC_KEY, `${Date.now()}-${Math.random()}`); };
export function AuthProvider({children}:{children:ReactNode}) {
 const [user,setUser]=useState<User|null>(null); const [isLoading,setLoading]=useState(true);
 const queryClient=useQueryClient(); const generation=useRef(0); const identity=useRef<User|null>(null); const pending=useRef(false);
 const clearSession=useCallback(()=>{ generation.current++; advanceSessionEpoch(); clearLegacyStorage(); const hadUser=!!identity.current; identity.current=null; setUser(null); setLoading(false); if(hadUser){void queryClient.cancelQueries();queryClient.clear();} },[queryClient]);
 const refetchUser=useCallback(async()=>{ if(pending.current)return; const current=generation.current;
  try { const data=await apiFetch('/auth/me'); if(current!==generation.current)return; if(!data.user)throw new Error('Invalid session response.');
   if(identity.current && (identity.current.id!==data.user.id || identity.current.role!==data.user.role)){advanceSessionEpoch();await queryClient.cancelQueries();queryClient.clear();}
   if(current===generation.current){identity.current=data.user;setUser(data.user);}
  } catch(e){if(current===generation.current){if(e instanceof ApiError&&e.statusCode===401)clearSession();else {clearSession();toast.error('Unable to validate session. Please retry.');}}}
  finally {if(current===generation.current)setLoading(false);}
 },[clearSession,queryClient]);
 useEffect(()=>{clearLegacyStorage();void refetchUser(); const invalid=()=>{if(!pending.current)clearSession();}; const focus=()=>{void refetchUser();}; const sync=(e:StorageEvent)=>{if(e.key===SYNC_KEY&&!pending.current){clearSession();void refetchUser();}};window.addEventListener('storage',sync); window.addEventListener('scenthaven:session-invalid',invalid);window.addEventListener('focus',focus); const timer=setInterval(focus,60000);return()=>{window.removeEventListener('storage',sync);window.removeEventListener('scenthaven:session-invalid',invalid);window.removeEventListener('focus',focus);clearInterval(timer);};},[refetchUser,clearSession]);
 const login=async(email:string,password:string)=>{if(pending.current)throw new Error('Authentication request in progress.');pending.current=true;generation.current++;advanceSessionEpoch();try{const data=await apiFetch('/auth/login',{method:'POST',body:JSON.stringify({email:email.trim().toLowerCase(),password})});if(!data.user||data.token)throw new Error('Invalid browser login response.');const confirmed=await apiFetch('/auth/me');if(confirmed.user?.id!==data.user.id)throw new Error('Session cookie not accepted.');await queryClient.cancelQueries();queryClient.clear();advanceSessionEpoch();identity.current=confirmed.user;setUser(confirmed.user);setLoading(false);announce();return confirmed.user as User;}finally{pending.current=false;}};
 const register=async(name:string,email:string)=>{await apiFetch('/auth/register',{method:'POST',body:JSON.stringify({name:name.trim(),email:email.trim().toLowerCase()})});};
 const logout=async()=>{if(pending.current)return false;pending.current=true;generation.current++;advanceSessionEpoch();try{await apiFetch('/auth/logout',{method:'POST'});clearSession();announce();toast.success('Signed out.');return true;}catch(e){if(e instanceof ApiError&&e.statusCode===401){clearSession();announce();return true;}toast.error('Sign-out could not be confirmed. Please retry.');return false;}finally{pending.current=false;}};
 return <AuthContext.Provider value={{user,isLoggedIn:!!user,isLoading,login,register,logout,clearSession,refetchUser}}>{children}</AuthContext.Provider>;
}
export function useAuth(){const context=useContext(AuthContext);if(!context)throw new Error('useAuth must be used within AuthProvider');return context;}
