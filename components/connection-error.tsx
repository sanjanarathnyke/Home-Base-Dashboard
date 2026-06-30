'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

interface ConnectionErrorProps {
  onRetry?: () => void;
  title?: string;
  message?: string;
}

export function ConnectionError({
  onRetry,
  title = 'Connection Disrupted',
  message = 'Please check your network connection or try again later.',
}: ConnectionErrorProps) {
  const router = useRouter();
  const [retrying, setRetrying] = useState(false);
  const [dots, setDots] = useState('');

  // Animate the wifi signal bars
  const [wifiPulse, setWifiPulse] = useState(0);

  useEffect(() => {
    const dotsInterval = setInterval(() => {
      setDots((d) => (d.length >= 3 ? '' : d + '.'));
    }, 500);
    return () => clearInterval(dotsInterval);
  }, []);

  useEffect(() => {
    const wifiInterval = setInterval(() => {
      setWifiPulse((p) => (p + 1) % 3);
    }, 800);
    return () => clearInterval(wifiInterval);
  }, []);

  const handleRetry = async () => {
    setRetrying(true);
    await new Promise((r) => setTimeout(r, 1500));
    if (onRetry) {
      onRetry();
    } else {
      router.refresh();
    }
    setRetrying(false);
  };

  const handleGoHome = () => {
    router.push('/dashboard');
  };

  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen w-full"
      style={{ background: '#050d1a' }}
    >
      {/* Scanline overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.08) 2px, rgba(0,0,0,0.08) 4px)',
        }}
      />

      <div className="relative z-10 flex flex-col items-center px-6 text-center max-w-2xl w-full">
        {/* Title */}
        <h1
          className="text-5xl md:text-6xl font-bold mb-10 tracking-wider"
          style={{
            fontFamily: 'var(--font-bitcount-single), monospace',
            color: '#ffffff',
            textShadow: '0 0 30px rgba(100,160,255,0.3)',
            letterSpacing: '0.06em',
          }}
        >
          {title}
        </h1>

        {/* Illustration */}
        <div className="mb-10 relative" style={{ width: 460, maxWidth: '100%', height: 240 }}>
          <svg
            viewBox="0 0 460 240"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full"
          >
            {/* ======== ROUTER (left) ======== */}
            {/* Router body */}
            <rect x="52" y="155" width="110" height="36" rx="6" fill="#6ca0c8" />
            <rect x="58" y="161" width="98" height="24" rx="4" fill="#7ab4d8" />
            {/* Router lights */}
            <circle cx="74" cy="173" r="4" fill="#f0c040" />
            <circle cx="90" cy="173" r="4" fill="#50dd70" />
            <circle cx="106" cy="173" r="4" fill="#50dd70" />
            <circle cx="122" cy="173" r="4" fill="#50dd70" />
            {/* Router base */}
            <rect x="64" y="191" width="86" height="8" rx="2" fill="#5888a8" />
            {/* Router antennas */}
            <rect x="74" y="130" width="6" height="28" rx="3" fill="#6ca0c8" />
            <rect x="134" y="130" width="6" height="28" rx="3" fill="#6ca0c8" />

            {/* Wifi arcs - animated via CSS classes */}
            {/* Arc 1 (innermost) */}
            <path
              d="M 77 128 Q 107 108 137 128"
              stroke={wifiPulse >= 0 ? '#40aaff' : '#2255aa'}
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
              style={{ transition: 'stroke 0.3s' }}
            />
            {/* Arc 2 */}
            <path
              d="M 65 118 Q 107 90 149 118"
              stroke={wifiPulse >= 1 ? '#40aaff' : '#2255aa'}
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
              style={{ transition: 'stroke 0.3s', opacity: wifiPulse >= 1 ? 1 : 0.4 }}
            />
            {/* Arc 3 (outermost) */}
            <path
              d="M 52 107 Q 107 72 162 107"
              stroke={wifiPulse >= 2 ? '#40aaff' : '#2255aa'}
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
              style={{ transition: 'stroke 0.3s', opacity: wifiPulse >= 2 ? 1 : 0.4 }}
            />

            {/* ======== BROKEN CABLE ======== */}
            {/* Cable left half - from router to break */}
            <path
              d="M 162 173 L 200 173 L 210 180 L 218 165 L 226 178"
              stroke="#cc2222"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            {/* Cable right half - from break to server */}
            <path
              d="M 234 170 L 242 180 L 248 162 L 256 173 L 298 173"
              stroke="#cc2222"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />

            {/* Break / spark cluster in the middle */}
            <circle cx="222" cy="172" r="5" fill="#ff4444" />
            <circle cx="232" cy="170" r="5" fill="#ff4444" />
            {/* small spark dots */}
            <circle cx="218" cy="162" r="3" fill="#ffcc00" />
            <circle cx="236" cy="163" r="3" fill="#44dd88" />
            <circle cx="226" cy="180" r="3" fill="#4488ff" />
            <circle cx="228" cy="158" r="2" fill="#ff8844" />

            {/* ======== SERVER STACK (right) ======== */}
            {/* Shadow */}
            <ellipse cx="355" cy="220" rx="65" ry="10" fill="#0a1528" opacity="0.6" />

            {/* Server unit 3 (bottom) */}
            <rect x="295" y="180" width="120" height="36" rx="4" fill="#1a3060" />
            <rect x="295" y="176" width="120" height="8" rx="2" fill="#22408a" />
            <rect x="303" y="188" width="60" height="6" rx="2" fill="#2050aa" />
            <rect x="375" y="188" width="10" height="6" rx="2" fill="#304080" />
            <rect x="389" y="188" width="10" height="6" rx="2" fill="#304080" />
            <circle cx="397" cy="200" r="3" fill="#1a3060" />

            {/* Server unit 2 (middle) */}
            <rect x="288" y="140" width="124" height="38" rx="4" fill="#1e3870" />
            <rect x="288" y="136" width="124" height="8" rx="2" fill="#2a4a9a" />
            <rect x="297" y="150" width="65" height="6" rx="2" fill="#2454b4" />
            <rect x="297" y="160" width="40" height="4" rx="2" fill="#1e3870" />
            <circle cx="384" cy="153" r="3" fill="#30c060" />
            <circle cx="396" cy="153" r="3" fill="#30c060" />

            {/* Server unit 1 (top) */}
            <rect x="282" y="100" width="128" height="38" rx="4" fill="#223880" />
            <rect x="282" y="96" width="128" height="8" rx="2" fill="#2e4aaa" />
            <rect x="291" y="110" width="70" height="6" rx="2" fill="#2858c4" />
            <rect x="291" y="120" width="45" height="4" rx="2" fill="#223880" />
            <circle cx="380" cy="113" r="3" fill="#30c060" />
            <circle cx="392" cy="113" r="3" fill="#30c060" />
            <circle cx="380" cy="124" r="3" fill="#30c060" />

            {/* Red warning badge on server */}
            <rect x="318" y="158" width="52" height="52" rx="6" fill="#cc1122" />
            <text
              x="344"
              y="193"
              textAnchor="middle"
              dominantBaseline="middle"
              fill="white"
              fontSize="32"
              fontWeight="bold"
            >
              !
            </text>
          </svg>
        </div>

        {/* No connection label */}
        <p
          className="text-xl md:text-2xl font-bold mb-4"
          style={{
            fontFamily: 'var(--font-bitcount-single), monospace',
            color: '#ffffff',
            letterSpacing: '0.03em',
          }}
        >
          No connection to the server.
        </p>

        {/* Sub-message */}
        <p
          className="text-sm md:text-base mb-10"
          style={{
            fontFamily: 'var(--font-geist-mono), monospace',
            color: '#6699cc',
            letterSpacing: '0.04em',
            maxWidth: 480,
          }}
        >
          {retrying ? `Reconnecting${dots}` : message}
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
          {/* Retry button */}
          <button
            id="connection-error-retry-btn"
            onClick={handleRetry}
            disabled={retrying}
            style={{
              fontFamily: 'var(--font-bitcount-single), monospace',
              background: 'transparent',
              border: '2px solid #2a5080',
              color: '#ffffff',
              fontSize: '1.1rem',
              letterSpacing: '0.08em',
              padding: '14px 52px',
              borderRadius: '8px',
              cursor: retrying ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s ease',
              opacity: retrying ? 0.6 : 1,
              boxShadow: '0 0 0 0 rgba(60,120,220,0)',
              minWidth: 180,
            }}
            onMouseEnter={(e) => {
              if (!retrying) {
                (e.currentTarget as HTMLButtonElement).style.background = 'rgba(42,80,128,0.4)';
                (e.currentTarget as HTMLButtonElement).style.borderColor = '#4488cc';
                (e.currentTarget as HTMLButtonElement).style.boxShadow =
                  '0 0 18px rgba(60,120,220,0.4)';
              }
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
              (e.currentTarget as HTMLButtonElement).style.borderColor = '#2a5080';
              (e.currentTarget as HTMLButtonElement).style.boxShadow =
                '0 0 0 0 rgba(60,120,220,0)';
            }}
          >
            {retrying ? 'Retrying...' : 'Retry'}
          </button>

          {/* Go Home button */}
          <button
            id="connection-error-home-btn"
            onClick={handleGoHome}
            disabled={retrying}
            style={{
              fontFamily: 'var(--font-bitcount-single), monospace',
              background: 'transparent',
              border: '2px solid #1a3050',
              color: '#6699cc',
              fontSize: '1.1rem',
              letterSpacing: '0.08em',
              padding: '14px 52px',
              borderRadius: '8px',
              cursor: retrying ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s ease',
              minWidth: 180,
            }}
            onMouseEnter={(e) => {
              if (!retrying) {
                (e.currentTarget as HTMLButtonElement).style.color = '#88bbee';
                (e.currentTarget as HTMLButtonElement).style.borderColor = '#2a4870';
                (e.currentTarget as HTMLButtonElement).style.background = 'rgba(20,50,80,0.3)';
              }
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.color = '#6699cc';
              (e.currentTarget as HTMLButtonElement).style.borderColor = '#1a3050';
              (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
            }}
          >
            Go Home
          </button>
        </div>

        {/* Status indicator */}
        <div className="flex items-center gap-2 mt-10 opacity-40">
          <div
            className="w-2 h-2 rounded-full"
            style={{ background: '#cc2222', animation: 'pulse 1.5s infinite' }}
          />
          <span
            style={{
              fontFamily: 'var(--font-geist-mono), monospace',
              color: '#6699cc',
              fontSize: '0.75rem',
              letterSpacing: '0.06em',
            }}
          >
            SERVER UNREACHABLE
          </span>
        </div>
      </div>
    </div>
  );
}
