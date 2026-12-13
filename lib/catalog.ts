import { apiFetch } from '@/lib/api/httpClient';
import type { Product } from '@/lib/types';
export type CatalogResult={products:Product[];totalCount:number};
export type CatalogFilters={brands:string[];categories:string[];maxPrice:number};
export const catalogRefresh={staleTime:0,refetchOnWindowFocus:true,refetchOnReconnect:true,refetchInterval:15000,refetchIntervalInBackground:false} as const;
export const money=(v:number|string)=>new Intl.NumberFormat('en-GH',{style:'currency',currency:'GHS'}).format(Number(v));
export function wholesale(p:Product){const price=Number(p.wholesalePrice),min=Number(p.wholesaleMinQuantity);return p.wholesaleEnabled&&price>0&&price<=Number(p.price)&&Number.isInteger(min)&&min>=2?{price,min}:null;}
export async function catalogList(params:string,signal?:AbortSignal):Promise<CatalogResult>{return apiFetch('/products?'+params,{signal});}
export async function catalogFilters(signal?:AbortSignal):Promise<CatalogFilters>{return apiFetch('/products/filters',{signal});}
