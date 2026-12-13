'use client';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, ShoppingBag } from 'lucide-react';
import type { Product } from '@/lib/types';
import { useCart } from '@/lib/hooks/useCart';
import { useWishlist } from '@/lib/hooks/useWishlist';
import { money, wholesale } from '@/lib/catalog';
export function ProductCard({product,onQuickView}:{product:Product;onQuickView?:(p:Product)=>void}){
 const {addToCart,cartDetails}=useCart();const {toggleWishlist,isProductInWishlist}=useWishlist();
 const saved=isProductInWishlist(product.id), offer=wholesale(product), inCart=cartDetails.find(i=>i.productId===product.id)?.quantity??0;
 const stock=Math.max(0,product.availableStock),href=`/product/${product.id}`;
 return <article className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-stone-200 bg-white text-stone-900">
 <div className="relative aspect-[4/5] overflow-hidden bg-[#f4f1eb]">
 <Link href={href} className="absolute inset-0 focus-visible:outline-2 focus-visible:outline-offset-[-3px]" aria-label={product.name}>{product.images?.[0]?<Image src={product.images[0]} alt={product.name} fill sizes="(max-width:640px) 50vw,(max-width:1200px) 33vw, 260px" className="object-contain transition-transform duration-300 group-hover:scale-105"/>:<span className="grid h-full place-items-center text-xs text-stone-500">Image unavailable</span>}</Link>
 <button type="button" onClick={()=>toggleWishlist(product.id)} aria-label={saved?'Remove from wishlist':'Add to wishlist'} aria-pressed={saved} className="absolute right-2 top-2 grid size-11 place-items-center rounded-full bg-white text-stone-900 shadow-sm"><Heart size={19} fill={saved?'currentColor':'none'}/></button>
 </div><div className="flex flex-1 flex-col gap-2 p-3 sm:p-4"><p className="break-words text-[11px] font-semibold uppercase tracking-wider text-[#80652e]">{product.brand}</p><Link href={href} className="break-words font-serif text-base leading-snug hover:underline sm:text-lg">{product.name}</Link>
 <p className="break-words text-xs text-stone-600">{[product.volumeMl?`${product.volumeMl} ml`:null,product.concentration,product.category].filter(Boolean).join(' · ')}</p>
 <p className="text-base font-semibold tabular-nums">{money(product.price)} <span className="text-[11px] font-normal text-stone-500">/ bottle</span></p>
 {Number(product.originalPrice)>Number(product.price)&&<p className="text-xs text-stone-500 line-through">{money(product.originalPrice!)}</p>}
 {offer&&<Link href={href} className="break-words rounded-md bg-[#f5f0e6] p-2 text-xs text-[#735a27]">Wholesale preview: {money(offer.price)} · {offer.min}+ units</Link>}
 <p className={`text-xs ${stock?'text-green-800':'text-stone-600'}`}>{stock?`${stock} available`:'Out of stock'}</p>
 {Boolean(product.reviewCount)&&<p className="text-xs text-stone-600">★ {Number(product.rating??0).toFixed(1)} ({product.reviewCount})</p>}
 <button type="button" disabled={stock<=inCart} onClick={()=>addToCart(product.id,1)} className="mt-auto flex min-h-11 items-center justify-center gap-1 rounded-md bg-[#202124] px-2 text-xs font-semibold text-white disabled:bg-stone-200 disabled:text-stone-500 sm:text-sm"><ShoppingBag size={15} className="shrink-0"/>{!stock?'Sold out':stock<=inCart?'Stock limit':'Add to bag'}</button>
 {onQuickView&&<button type="button" onClick={()=>onQuickView(product)} className="min-h-11 text-xs underline">Quick view</button>}</div></article>;
}
