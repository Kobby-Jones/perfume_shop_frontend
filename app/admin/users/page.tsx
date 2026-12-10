'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api/httpClient';
import { useAuth } from '@/lib/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loader2, Users } from 'lucide-react';
import { useAlert } from '@/components/shared/ModalAlert';

type UserRow = {id:number; name:string; email:string|null; phoneNumber:string|null; role:string; isVerified:boolean; emailVerifiedAt:string|null; disabledAt:string|null; createdAt:string; totalOrders:number};
type Pagination = {page:number; totalCount:number; totalPages:number};
type Audit = {id:number; actorId:number; targetId:number; action:string; previousRole:string; newRole:string; createdAt:string};
type AccessChange = {id:number; role?:'staff'|'user'; active?:boolean; description:string};
export default function AccountsPage(){
 const {user}=useAuth(); const {alert}=useAlert(); const qc=useQueryClient();
 const [search,setSearch]=useState(''),[role,setRole]=useState(''),[page,setPage]=useState(1),[auditPage,setAuditPage]=useState(1);
 const [pending,setPending]=useState<AccessChange|null>(null);
 const allowed=user?.role==='admin';
 const accounts=useQuery<{users:UserRow[];pagination:Pagination}>({queryKey:['adminUsers',page,search,role],enabled:allowed,queryFn:()=>apiFetch('/admin/users?'+new URLSearchParams({page:String(page),limit:'20',...(search.trim()?{search:search.trim()}:{}),...(role?{role}:{})}).toString())});
 const audit=useQuery<{events:Audit[];pagination:Pagination}>({queryKey:['adminAudit',auditPage],enabled:allowed,queryFn:()=>apiFetch(`/admin/audit?page=${auditPage}&limit=20`)});
 const update=useMutation({mutationFn:({id,description,...body}:AccessChange)=>apiFetch(`/admin/users/${id}/access`,{method:'PATCH',body:JSON.stringify(body)}),onSuccess:async()=>{setPending(null);await Promise.all([qc.invalidateQueries({queryKey:['adminUsers']}),qc.invalidateQueries({queryKey:['adminAudit']})]);alert({title:'Access updated',message:'The account’s previous sessions have been revoked.',variant:'success'});},onError:(e:Error)=>{setPending(null);alert({title:'Update failed',message:e.message,variant:'error'});}});
 if(!allowed)return null;
 return <div className="space-y-6">
  <header><h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2"><Users/> Accounts & Access</h1><p className="text-sm text-muted-foreground mt-2">Staff register and verify their own email first. Promote only trusted, dedicated staff accounts. Administrator accounts cannot be changed here. Deactivation preserves order history.</p></header>
  <div className="flex flex-col sm:flex-row gap-3"><Input value={search} maxLength={254} onChange={e=>{setSearch(e.target.value);setPage(1);}} placeholder="Search name, email, phone or ID"/><select aria-label="Filter role" className="border rounded-md p-2 bg-white" value={role} onChange={e=>{setRole(e.target.value);setPage(1);}}><option value="">All roles</option><option value="user">Customer</option><option value="staff">Staff</option><option value="admin">Administrator</option></select></div>
  {accounts.isPending?<Loader2 className="animate-spin"/>:accounts.isError?<p role="alert">Unable to load accounts. <Button onClick={()=>accounts.refetch()} variant="outline">Retry</Button></p>:<>
  <div className="bg-white rounded-lg border overflow-x-auto"><table className="min-w-full text-sm"><thead className="bg-gray-50 text-left"><tr>{['ID','Account','Role','Status','Orders','Actions'].map(v=><th key={v} className="p-3">{v}</th>)}</tr></thead><tbody>{accounts.data?.users.map(u=>{
    const verified=Boolean(u.email&&u.isVerified&&u.emailVerifiedAt); const managed=verified&&['user','staff'].includes(u.role)&&u.id!==user?.id;
    return <tr key={u.id} className="border-t"><td className="p-3">{u.id}</td><td className="p-3"><strong>{u.name}</strong><div className="text-muted-foreground">{u.email||u.phoneNumber||'No contact'}</div></td><td className="p-3 capitalize">{u.role==='user'?'customer':u.role}</td><td className="p-3"><Badge variant="outline">{u.disabledAt?'Disabled':verified?'Verified':'Unverified'}</Badge></td><td className="p-3">{u.totalOrders}</td><td className="p-3"><div className="flex gap-2 flex-wrap">{managed&&!u.disabledAt&&<Button size="sm" variant="outline" disabled={update.isPending} onClick={()=>setPending({id:u.id,role:u.role==='staff'?'user':'staff',description:`Change ${u.name} to ${u.role==='staff'?'customer':'staff'}? Existing sessions will be revoked.`})}>{u.role==='staff'?'Remove staff role':'Grant staff role'}</Button>}{managed&&<Button size="sm" variant="outline" disabled={update.isPending} onClick={()=>setPending({id:u.id,active:!!u.disabledAt,description:`${u.disabledAt?'Reactivate':'Deactivate'} ${u.name}? Existing sessions will be revoked.`})}>{u.disabledAt?'Reactivate':'Deactivate'}</Button>}{!managed&&<span className="text-muted-foreground">Protected / not eligible</span>}</div></td></tr>;
  })}{!accounts.data?.users.length&&<tr><td colSpan={6} className="p-4">No matching accounts.</td></tr>}</tbody></table></div>
  <div className="flex items-center justify-between"><Button variant="outline" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Previous</Button><span className="text-sm">Page {page} · {accounts.data?.pagination.totalCount??0} accounts</span><Button variant="outline" disabled={page>=(accounts.data?.pagination.totalPages??0)} onClick={()=>setPage(p=>p+1)}>Next</Button></div></>}
  {pending&&<div className="border rounded-lg p-4 space-y-3" role="group" aria-label="Confirm access change"><p>{pending.description}</p><div className="flex gap-2"><Button variant="outline" disabled={update.isPending} onClick={()=>setPending(null)}>Cancel</Button><Button disabled={update.isPending} onClick={()=>update.mutate(pending)}>{update.isPending?'Applying…':'Confirm change'}</Button></div></div>}
  <section className="space-y-3"><h2 className="text-xl font-semibold">Account access audit</h2>{audit.isPending?<Loader2 className="animate-spin"/>:audit.isError?<p role="alert">Unable to load audit records. <Button variant="outline" onClick={()=>audit.refetch()}>Retry</Button></p>:<><div className="overflow-x-auto border rounded-lg bg-white"><table className="min-w-full text-sm"><thead className="bg-gray-50 text-left"><tr>{['Date','Action','Actor ID','Target ID','Role change'].map(v=><th className="p-3" key={v}>{v}</th>)}</tr></thead><tbody>{audit.data?.events.map(e=><tr key={e.id} className="border-t"><td className="p-3">{new Date(e.createdAt).toLocaleString()}</td><td className="p-3">{e.action.replace(/_/g,' ')}</td><td className="p-3">{e.actorId}</td><td className="p-3">{e.targetId}</td><td className="p-3">{e.previousRole} → {e.newRole}</td></tr>)}{!audit.data?.events.length&&<tr><td className="p-4" colSpan={5}>No access events.</td></tr>}</tbody></table></div><div className="flex justify-between items-center"><Button variant="outline" disabled={auditPage<=1} onClick={()=>setAuditPage(p=>p-1)}>Previous</Button><span className="text-sm">Page {auditPage}</span><Button variant="outline" disabled={auditPage>=(audit.data?.pagination.totalPages??0)} onClick={()=>setAuditPage(p=>p+1)}>Next</Button></div></>}</section>
 </div>;
}
