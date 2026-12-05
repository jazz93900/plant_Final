import React, { useState } from 'react';

/**
 * Interactive SVG Animated AgriVision Logo
 * - Fades and scales in
 * - SVG stroke drawing animation
 * - Gentle floating breathing loop
 * - Hover / Tap interactive ripple & leaf tilt
 * - Respects prefers-reduced-motion
 */
export default function LogoAnimation({ size = 120, interactive = true }) {
  const [isInteracting, setIsInteracting] = useState(false);
  const [ripples, setRipples] = useState([]);

  const handlePointerDown = (e) => {
    if (!interactive) return;
    setIsInteracting(true);
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();
    setRipples((prev) => [...prev.slice(-2), { id, x, y }]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 800);
  };

  const handlePointerUp = () => setIsInteracting(false);

  return (
    <div
      className={`agri-logo-wrapper ${isInteracting ? 'logo-interactive-active' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onMouseEnter={() => interactive && setIsInteracting(true)}
      onMouseLeave={() => interactive && setIsInteracting(false)}
      style={{ width: size, height: size }}
      role="img"
      aria-label="AgriVision Animated Leaf Logo"
    >
      {/* Background Glow */}
      <div className="logo-glow"></div>

      {/* Ripple Rings */}
      {ripples.map((rip) => (
        <span
          key={rip.id}
          className="logo-ripple"
          style={{ left: rip.x, top: rip.y }}
        />
      ))}

      {/* Vector Leaf SVG */}
      <svg
        className="agri-logo-svg"
        viewBox="0 0 200 200"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="leafGradMain" x1="20" y1="20" x2="180" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="45%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
          <linearGradient id="leafGradSecondary" x1="180" y1="20" x2="20" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6ee7b7" />
            <stop offset="60%" stopColor="#059669" />
            <stop offset="100%" stopColor="#064e3b" />
          </linearGradient>
          <filter id="leafShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="8" stdDeviation="12" floodColor="#047857" floodOpacity="0.35" />
          </filter>
        </defs>

        {/* Outer Circular Aura */}
        <circle
          cx="100"
          cy="100"
          r="86"
          stroke="url(#leafGradMain)"
          strokeWidth="2.5"
          strokeDasharray="14 10"
          className="logo-aura-ring"
        />

        {/* Main Leaf Body - Left Petal */}
        <path
          d="M 100 24 C 60 48 34 92 48 138 C 58 168 84 182 100 186 C 100 130 100 70 100 24 Z"
          fill="url(#leafGradMain)"
          className="leaf-petal leaf-left"
          filter="url(#leafShadow)"
        />

        {/* Main Leaf Body - Right Petal */}
        <path
          d="M 100 24 C 140 48 166 92 152 138 C 142 168 116 182 100 186 C 100 130 100 70 100 24 Z"
          fill="url(#leafGradSecondary)"
          className="leaf-petal leaf-right"
        />

        {/* Primary Central Vein - Animated Draw Stroke */}
        <path
          d="M 100 186 L 100 28"
          stroke="#ffffff"
          strokeWidth="3.5"
          strokeLinecap="round"
          className="leaf-vein-main"
        />

        {/* Lateral Branching Veins */}
        <path
          d="M 100 80 Q 75 68 60 76"
          stroke="rgba(255,255,255,0.7)"
          strokeWidth="2.2"
          strokeLinecap="round"
          className="leaf-vein-branch vein-1"
        />
        <path
          d="M 100 80 Q 125 68 140 76"
          stroke="rgba(255,255,255,0.7)"
          strokeWidth="2.2"
          strokeLinecap="round"
          className="leaf-vein-branch vein-2"
        />
        <path
          d="M 100 115 Q 70 106 56 120"
          stroke="rgba(255,255,255,0.7)"
          strokeWidth="2.2"
          strokeLinecap="round"
          className="leaf-vein-branch vein-3"
        />
        <path
          d="M 100 115 Q 130 106 144 120"
          stroke="rgba(255,255,255,0.7)"
          strokeWidth="2.2"
          strokeLinecap="round"
          className="leaf-vein-branch vein-4"
        />
        <path
          d="M 100 148 Q 78 142 70 154"
          stroke="rgba(255,255,255,0.7)"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="leaf-vein-branch vein-5"
        />
        <path
          d="M 100 148 Q 122 142 130 154"
          stroke="rgba(255,255,255,0.7)"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="leaf-vein-branch vein-6"
        />

        {/* Neural AI Synapse Nodes (Symbolizing Deep Learning) */}
        <circle cx="100" cy="28" r="4.5" fill="#34d399" className="synapse-node" />
        <circle cx="60" cy="76" r="3.5" fill="#6ee7b7" className="synapse-node node-1" />
        <circle cx="140" cy="76" r="3.5" fill="#6ee7b7" className="synapse-node node-2" />
        <circle cx="56" cy="120" r="3.5" fill="#a7f3d0" className="synapse-node node-3" />
        <circle cx="144" cy="120" r="3.5" fill="#a7f3d0" className="synapse-node node-4" />
      </svg>
    </div>
  );
}
