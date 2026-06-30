'use client';

import { useEffect } from 'react';

/**
 * Registers the service worker and handles online/offline events.
 * When the browser goes offline, redirects to /offline.html.
 * This component renders nothing — it's purely a side-effect runner.
 */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    // Register Service Worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((reg) => {
          console.log('[SW] Registered, scope:', reg.scope);
        })
        .catch((err) => {
          console.warn('[SW] Registration failed:', err);
        });
    }

    // If already offline when this loads, go to offline page
    if (!navigator.onLine) {
      window.location.replace('/offline.html');
      return;
    }

    // Listen for network going offline
    const handleOffline = () => {
      window.location.replace('/offline.html');
    };

    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return null;
}
