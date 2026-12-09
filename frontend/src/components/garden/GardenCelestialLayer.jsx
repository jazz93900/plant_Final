import React, { useEffect, useRef, useState } from 'react';
import { webAnim } from './gardenStyles';

const STARS = [
  { id: 's1', x: '12%', y: '14%', r: 1.8, delay: '0s' },
  { id: 's2', x: '24%', y: '8%', r: 1.4, delay: '0.6s' },
  { id: 's3', x: '38%', y: '18%', r: 2.0, delay: '1.1s' },
  { id: 's4', x: '54%', y: '10%', r: 1.5, delay: '0.3s' },
  { id: 's5', x: '68%', y: '16%', r: 2.1, delay: '1.5s' },
  { id: 's6', x: '81%', y: '9%', r: 1.6, delay: '0.8s' },
  { id: 's7', x: '90%', y: '21%', r: 1.8, delay: '1.9s' },
  { id: 's8', x: '18%', y: '27%', r: 1.3, delay: '1.3s' },
  { id: 's9', x: '61%', y: '25%', r: 1.5, delay: '0.4s' },
];

export default function GardenCelestialLayer({
  theme = 'light',
  scene = 'home',
  tokens,
  weatherMood,
  animate = true,
  isNarrow = false,
  reducedMotion = false,
}) {
  const isDark = theme === 'dark';
  const [duskFlash, setDuskFlash] = useState(false);
  const prevThemeRef = useRef(theme);

  useEffect(() => {
    if (prevThemeRef.current === theme) return;
    prevThemeRef.current = theme;
    if (reducedMotion) return;
    setDuskFlash(true);
    const timer = setTimeout(() => setDuskFlash(false), 750);
    return () => clearTimeout(timer);
  }, [theme, reducedMotion]);

  const showStars = isDark && !weatherMood?.isRainy;
  const cloudOpacity = weatherMood?.isCloudy ? 0.95 : scene === 'auth' ? 0.72 : 0.88;
  const sunOpacity = isDark ? 0 : weatherMood?.isRainy ? 0.35 : 1;

  return (
    <div style={layerFill}>
      {/* Sky gradient */}
      <svg width="100%" height="100%" preserveAspectRatio="none" style={layerFill}>
        <defs>
          <linearGradient id="gvSkyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={tokens.skyTop} />
            <stop offset="55%" stopColor={tokens.skyMid} />
            <stop offset="100%" stopColor={tokens.skyBottom} />
          </linearGradient>
          <radialGradient id="gvHorizonGlow" cx="50%" cy="76%" r="55%">
            <stop offset="0%" stopColor={tokens.horizonGlow || tokens.glowColor} stopOpacity="0.9" />
            <stop offset="100%" stopColor={tokens.horizonGlow || tokens.glowColor} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="100%" height="100%" fill="url(#gvSkyGrad)" />
        <rect x="0" y="0" width="100%" height="100%" fill="url(#gvHorizonGlow)" />
      </svg>

      {/* Smooth dusk band during light <-> dark transition */}
      <div
        className="gv-dusk-veil"
        style={{
          ...layerFill,
          backgroundColor: '#f97316',
          opacity: duskFlash ? 0.38 : 0,
        }}
      />

      {/* Night stars */}
      {showStars && (
        <div style={layerFill}>
          {STARS.slice(0, isNarrow ? 5 : STARS.length).map((star) => (
            <div
              key={star.id}
              style={{
                position: 'absolute',
                backgroundColor: '#f8fafc',
                left: star.x,
                top: star.y,
                width: star.r * 2,
                height: star.r * 2,
                borderRadius: star.r,
                ...webAnim(`gv-twinkle 3.2s ease-in-out ${star.delay} infinite`, animate, 'center center'),
              }}
            />
          ))}
        </div>
      )}

      {/* Sun (slides down behind horizon in dark mode) */}
      <div
        className="gv-celestial-sun"
        style={{
          position: 'absolute',
          left: isNarrow ? '8%' : '12%',
          top: isNarrow ? '7%' : '8%',
          opacity: sunOpacity,
          transform: `translateY(${isDark ? 260 : 0}px)`,
        }}
      >
        <div style={webAnim('gv-sun-pulse 5.5s ease-in-out infinite', animate, 'center center')}>
          <svg width={isNarrow ? 110 : 148} height={isNarrow ? 110 : 148} viewBox="0 0 148 148">
            <defs>
              <radialGradient id="sunAura" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
                <stop offset="45%" stopColor="#fde047" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="74" cy="74" r="70" fill="url(#sunAura)" />
            <g style={webAnim('gv-sun-rays 36s linear infinite', animate, '74px 74px')}>
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                <rect
                  key={deg}
                  x="72"
                  y="14"
                  width="4"
                  height="16"
                  rx="2"
                  fill="#fde68a"
                  opacity="0.72"
                  transform={`rotate(${deg} 74 74)`}
                />
              ))}
            </g>
            <circle cx="74" cy="74" r="28" fill="#fef08a" />
            <circle cx="74" cy="74" r="22" fill="#fde047" opacity="0.7" />
          </svg>
        </div>
      </div>

      {/* Moon (rises in dark mode) */}
      <div
        className="gv-celestial-moon"
        style={{
          position: 'absolute',
          right: isNarrow ? '10%' : '14%',
          top: isNarrow ? '7%' : '8%',
          opacity: isDark ? 1 : 0,
          transform: `translateY(${isDark ? 0 : 220}px)`,
        }}
      >
        <svg width={isNarrow ? 96 : 124} height={isNarrow ? 96 : 124} viewBox="0 0 124 124">
          <defs>
            <radialGradient id="moonAura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.7" />
              <stop offset="55%" stopColor="#cbd5e1" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#94a3b8" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="62" cy="62" r="58" fill="url(#moonAura)" />
          <circle cx="62" cy="62" r="26" fill="#f1f5f9" />
          <circle cx="54" cy="54" r="4" fill="#cbd5e1" opacity="0.6" />
          <circle cx="70" cy="66" r="5.5" fill="#cbd5e1" opacity="0.45" />
          <circle cx="60" cy="74" r="3" fill="#cbd5e1" opacity="0.5" />
        </svg>
      </div>

      {/* Parallax Clouds */}
      <div
        style={{
          position: 'absolute',
          top: '11%',
          left: '26%',
          opacity: cloudOpacity,
          ...webAnim(
            weatherMood?.isWindy ? 'gv-cloud-drift-1 22s ease-in-out infinite' : 'gv-cloud-drift-1 42s ease-in-out infinite',
            animate,
            'center center'
          ),
        }}
      >
        <svg width={isNarrow ? 150 : 210} height={74} viewBox="0 0 210 74">
          <path
            d="M32 58 C16 58 8 48 12 36 C16 24 30 22 40 28 C48 12 72 8 90 18 C104 6 132 10 142 26 C158 22 178 30 180 44 C182 54 170 58 156 58 Z"
            fill={tokens.cloudFill}
          />
          <path d="M28 58 C60 54 130 54 164 58 Z" fill={tokens.cloudShadow} />
        </svg>
      </div>

      {!isNarrow && (
        <div
          style={{
            position: 'absolute',
            top: '7%',
            right: '24%',
            opacity: cloudOpacity * 0.9,
            ...webAnim(
              weatherMood?.isWindy ? 'gv-cloud-drift-2 28s ease-in-out infinite' : 'gv-cloud-drift-2 54s ease-in-out infinite',
              animate,
              'center center'
            ),
          }}
        >
          <svg width={180} height={64} viewBox="0 0 180 64">
            <path
              d="M26 50 C14 50 8 42 12 32 C16 22 28 20 36 25 C44 10 66 8 82 17 C96 7 120 11 128 25 C144 22 158 30 160 40 C162 48 150 50 138 50 Z"
              fill={tokens.cloudFill}
            />
          </svg>
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          top: '21%',
          right: '6%',
          opacity: cloudOpacity * 0.82,
          ...webAnim('gv-cloud-drift-1 62s ease-in-out 4s infinite', animate, 'center center'),
        }}
      >
        <svg width={isNarrow ? 120 : 165} height={58} viewBox="0 0 165 58">
          <path
            d="M22 46 C10 46 6 38 10 29 C14 20 26 18 34 22 C42 9 62 7 76 15 C88 6 110 10 118 22 C132 19 144 27 146 36 C148 44 136 46 124 46 Z"
            fill={tokens.cloudFill}
          />
        </svg>
      </div>
    </div>
  );
}

const layerFill = {
  position: 'absolute',
  inset: 0,
  pointerEvents: 'none',
};
