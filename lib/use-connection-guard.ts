'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

const getApiBaseUrl = () => {
  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:5001`;
  }
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
};

/**
 * Actively probes both the backend API server and frontend server.
 * Returns true if BOTH are reachable, false if either is down.
 */
async function probeServer(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    
    // Check Backend
    const backendRes = await fetch(`${getApiBaseUrl()}/health`, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });
    
    // Check Frontend
    const frontendRes = await fetch('/', {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });

    clearTimeout(timeout);
    return backendRes.ok && frontendRes.ok;
  } catch {
    return false;
  }
}

interface UseConnectionGuardResult {
  isServerDown: boolean;
  retry: () => void;
}

/**
 * Polls the backend every `intervalMs` milliseconds.
 * Immediately redirects to /offline.html on the first failed probe.
 */
export function useConnectionGuard(intervalMs = 5000): UseConnectionGuardResult {
  const [isServerDown, setIsServerDown] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isMounted = useRef(true);

  const check = useCallback(async () => {
    const ok = await probeServer();
    if (!isMounted.current) return;
    
    if (!ok) {
      setIsServerDown(true);
      window.location.replace('/offline.html');
    } else {
      setIsServerDown(false);
    }
  }, []);

  const retry = useCallback(() => {
    check();
  }, [check]);

  useEffect(() => {
    isMounted.current = true;

    // Run immediately on mount
    check();

    // Then poll on interval
    intervalRef.current = setInterval(check, intervalMs);

    return () => {
      isMounted.current = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [check, intervalMs]);

  return { isServerDown, retry };
}
