'use client';
import { useState } from 'react';
import { motion } from 'motion/react';

/** A tiny live supply-and-demand model used on the landing page. Linear curves: Qd = a - bP, Qs = c + dP. */
export function MiniMarket() {
  const [shift, setShift] = useState(0); // demand shift in quantity units
  const W = 320, H = 240, pad = 34;
  const a = 60 + shift, b = 1, c = 0, d = 1; // P range 0..60, Q range 0..80
  const Pe = (a - c) / (b + d), Qe = c + d * Pe;
  const x = (q: number) => pad + (q / 80) * (W - pad * 1.5);
  const y = (p: number) => H - pad - (p / 60) * (H - pad * 1.6);
  const line = (q1: number, p1: number, q2: number, p2: number) => `M${x(q1)},${y(p1)} L${x(q2)},${y(p2)}`;
  const demandPath = line(Math.max(0, a - 60), Math.min(60, a), a, 0);
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Supply and demand. Equilibrium price ${Pe.toFixed(0)}, quantity ${Qe.toFixed(0)}.`}>
        <path d={`M${pad},${pad * 0.6} L${pad},${H - pad} L${W - pad * 0.4},${H - pad}`} stroke="rgba(255,255,255,.35)" fill="none" strokeWidth="1.2" />
        <text x={pad - 8} y={pad * 0.6 + 4} fill="#98a1ba" fontSize="11" textAnchor="end">P</text>
        <text x={W - pad * 0.4} y={H - pad + 16} fill="#98a1ba" fontSize="11" textAnchor="end">Q</text>
        <path d={line(0, 0, 60, 60)} stroke="#22d3ee" strokeWidth="2.5" fill="none" />
        <text x={x(60) + 4} y={y(60) + 4} fill="#22d3ee" fontSize="11">S</text>
        <motion.path d={demandPath} animate={{ d: demandPath }} stroke="#9a85ff" strokeWidth="2.5" fill="none" transition={{ type: 'spring', stiffness: 120, damping: 18 }} />
        <motion.g animate={{ x: x(Qe), y: y(Pe) }} transition={{ type: 'spring', stiffness: 120, damping: 18 }}>
          <circle r="5" fill="#fff" />
        </motion.g>
        <motion.path animate={{ d: `M${pad},${y(Pe)} L${x(Qe)},${y(Pe)} L${x(Qe)},${H - pad}` }} stroke="rgba(255,255,255,.35)" strokeDasharray="4 4" fill="none" transition={{ type: 'spring', stiffness: 120, damping: 18 }} />
        <text x={x(a) - 2} y={y(0) - 6} fill="#9a85ff" fontSize="11" textAnchor="end">D</text>
      </svg>
      <label className="mt-3 block text-xs text-ink-300">
        <span className="flex justify-between"><span>Shift demand</span><span className="tabular-nums text-white">P* = {Pe.toFixed(1)} · Q* = {Qe.toFixed(1)}</span></span>
        <input type="range" min={-20} max={20} value={shift} onChange={(e) => setShift(Number(e.target.value))} className="mt-2 w-full accent-brand-400" aria-label="Shift the demand curve" />
      </label>
      <p className="mt-2 text-xs text-ink-400">
        {shift > 0 ? 'Demand increases → excess demand at the old price → price rises → extension of supply.' : shift < 0 ? 'Demand falls → excess supply at the old price → price falls → contraction of supply.' : 'Drag to shift demand and watch the price mechanism restore equilibrium.'}
      </p>
    </div>
  );
}
