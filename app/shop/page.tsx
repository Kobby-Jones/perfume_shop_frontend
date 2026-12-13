import { Suspense } from 'react';
import type { Metadata } from 'next';
import { CatalogShop } from '@/components/product/CatalogShop';
export const metadata:Metadata={title:'Shop fragrances | Scent Haven',description:'Explore fragrances by brand, category and wholesale availability.'};
export default function ShopPage(){return <Suspense fallback={<p className="py-12 text-center">Loading fragrances…</p>}><CatalogShop/></Suspense>;}
