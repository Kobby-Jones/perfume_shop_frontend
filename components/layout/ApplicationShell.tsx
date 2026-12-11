'use client';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { WhatsAppFloat } from '@/components/ui/WhatsAppFloat';
export function ApplicationShell({children}:{children:ReactNode}) {
  const pathname=usePathname();
  if(pathname==='/admin'||pathname.startsWith('/admin/')) return <>{children}</>;
  return <div className="flex min-h-screen flex-col"><Header/><main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">{children}</main><Footer/><WhatsAppFloat/></div>;
}
