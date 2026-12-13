import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getApiBaseUrl } from '@/lib/api/baseUrl';
import type { Product } from '@/lib/types';
import { ProductDetails } from '@/components/product/ProductDetails';
async function load(id:string):Promise<Product|null>{if(!/^\d+$/.test(id))return null;const res=await fetch(`${getApiBaseUrl()}/products/${id}`,{cache:'no-store'});if(res.status===404||res.status===400)return null;if(!res.ok)throw new Error('Unable to load fragrance.');return res.json();}
export async function generateMetadata({params}:{params:Promise<{id:string}>}):Promise<Metadata>{try{const p=await load((await params).id);return p?{title:`${p.name} | Scent Haven`,description:p.description.slice(0,160),openGraph:{images:p.images?.slice(0,1)??[]}}:{title:'Fragrance not found | Scent Haven'};}catch{return {title:'Fragrance | Scent Haven'};}}
export default async function ProductPage({params}:{params:Promise<{id:string}>}){const p=await load((await params).id);if(!p)notFound();return <ProductDetails key={p.id} product={p} relatedProducts={[]}/>;}
