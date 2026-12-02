'use client';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

const MarketField = dynamic(() => import('./market-field'), { ssr: false });

/** Loads the WebGL scene only when it can run well; otherwise shows a static gradient composition. */
export function HeroVisual() {
  const [mode, setMode] = useState<'static' | '3d'>('static');
  const [visible, setVisible] = useState(true);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.reducedMotion === 'true';
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    const lowPower = nav.connection?.saveData || (nav.deviceMemory !== undefined && nav.deviceMemory < 3);
    let webgl = false;
    try {
      const c = document.createElement('canvas');
      webgl = !!(c.getContext('webgl2') || c.getContext('webgl'));
    } catch {}
    if (!reduce && !lowPower && webgl) {
      // Safari has no requestIdleCallback.
      if ('requestIdleCallback' in window) {
        const id = window.requestIdleCallback(() => setMode('3d'), { timeout: 1200 });
        return () => window.cancelIdleCallback(id);
      }
      const t = setTimeout(() => setMode('3d'), 300);
      return () => clearTimeout(t);
    }
  }, []);

  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.01 });
    io.observe(ref.current);
    const onVis = () => setVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return (
    <div ref={ref} className="absolute inset-0 translate-y-[22%] opacity-70 md:translate-y-0 md:opacity-100" aria-hidden>
      <StaticField />
      {mode === '3d' && (
        <div className="absolute inset-0 animate-[fadein_1.6s_ease_forwards] opacity-0">
          <MarketField active={visible} />
        </div>
      )}
      <style>{`@keyframes fadein{to{opacity:1}}`}</style>
    </div>
  );
}

function StaticField() {
  return (
    <svg className="absolute inset-0 size-full opacity-70" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="sf-d" x1="0" x2="1"><stop offset="0" stopColor="#9a85ff" stopOpacity="0" /><stop offset=".5" stopColor="#9a85ff" /><stop offset="1" stopColor="#9a85ff" stopOpacity="0" /></linearGradient>
        <linearGradient id="sf-s" x1="0" x2="1"><stop offset="0" stopColor="#22d3ee" stopOpacity="0" /><stop offset=".5" stopColor="#22d3ee" /><stop offset="1" stopColor="#22d3ee" stopOpacity="0" /></linearGradient>
        <filter id="sf-b"><feGaussianBlur stdDeviation="14" /></filter>
      </defs>
      <path d="M100 200 C 400 300, 800 500, 1100 620" stroke="url(#sf-d)" strokeWidth="30" fill="none" filter="url(#sf-b)" />
      <path d="M100 620 C 400 520, 800 300, 1100 200" stroke="url(#sf-s)" strokeWidth="30" fill="none" filter="url(#sf-b)" />
      <circle cx="600" cy="410" r="10" fill="#fff" />
    </svg>
  );
}
