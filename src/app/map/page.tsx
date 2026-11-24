'use client';
/** The map is now the village on the home screen. Old links to /map/ land there. */
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function MapRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace('/'); }, [router]);
  return <p className="font-game p-10 text-center text-white/60">Heading to the village…</p>;
}
