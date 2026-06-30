'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Page() {
  const router = useRouter();

  useEffect(() => {
    router.push('/dashboard');
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="text-center">
        <div className="animate-spin mb-4">
          <div className="w-12 h-12 rounded-full border-4 border-border border-t-primary mx-auto"></div>
        </div>
        <p className="text-foreground">Loading dashboard...</p>
      </div>
    </div>
  );
}
