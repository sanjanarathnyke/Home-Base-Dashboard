'use client';

import { useEffect } from 'react';
import { ConnectionError } from '@/components/connection-error';

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[Dashboard Error]', error);
  }, [error]);

  return (
    <ConnectionError
      onRetry={reset}
      title="Connection Disrupted"
      message="Please check your network connection or try again later."
    />
  );
}
