'use client';

import { useEffect } from 'react';
import { ConnectionError } from '@/components/connection-error';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[Global Error]', error);
  }, [error]);

  return (
    <html lang="en" className="dark bg-background">
      <body>
        <ConnectionError
          onRetry={reset}
          title="Connection Disrupted"
          message="Please check your network connection or try again later."
        />
      </body>
    </html>
  );
}
