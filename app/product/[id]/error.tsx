'use client';
import Link from 'next/link';
export default function ProductError({reset}:{error:Error & {digest?:string};reset:()=>void}){return <section role="alert" className="mx-auto max-w-lg space-y-4 py-16 text-center"><h1 className="font-serif text-3xl">Unable to load this fragrance</h1><p>Please retry to check current availability.</p><button onClick={reset} className="min-h-11 rounded-md bg-stone-900 px-5 text-white">Retry</button><Link href="/shop" className="block underline">Back to shop</Link></section>;}
