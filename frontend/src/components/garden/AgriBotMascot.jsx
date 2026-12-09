import React from 'react';
import { webAnim } from './gardenStyles';

/**
 * Corner mascot for the AgriBot (Chat) scene:
 * Supports "Mr. AgriBot" ('mr') and "Ms. AgriBot" ('ms').
 * States: 'idle' | 'listening' | 'thinking' | 'answering' | 'success' | 'error'
 */
export default function AgriBotMascot({
  theme = 'light',
  mascotVariant = 'mr',
  state = 'idle',
  animate = true,
  isNarrow = false,
}) {
  const isDark = theme === 'dark';
  const isMs = mascotVariant === 'ms';

  const bodyColor = isDark ? '#334155' : '#e2e8f0';
  const bodyAccent = isDark ? '#1e293b' : '#cbd5e1';
  const visorColor = isDark ? '#0f172a' : '#1e293b';
  const glowColor =
    state === 'error'
      ? '#f87171'
      : state === 'listening'
      ? '#38bdf8'
      : state === 'thinking'
      ? '#fbbf24'
      : '#34d399';
  const gloveColor = isDark ? '#15803d' : '#22c55e';
  const leafColor = isDark ? '#34d399' : '#10b981';

  let bodyAnim = 'gv-bot-float 4.2s ease-in-out infinite';
  if (state === 'listening') bodyAnim = 'gv-bot-listen 2.0s ease-in-out infinite';
  else if (state === 'error') bodyAnim = 'gv-bot-shrug 1.8s ease-in-out infinite';

  return (
    <div
      style={{
        position: 'absolute',
        opacity: 0.92,
        right: isNarrow ? 8 : 22,
        bottom: isNarrow ? 70 : 78,
        transform: `scale(${isNarrow ? 0.72 : 0.9})`,
        transformOrigin: 'bottom right',
        pointerEvents: 'none',
      }}
    >
      <div style={webAnim(bodyAnim, animate, 'bottom center')}>
        <svg width={140} height={154} viewBox="0 0 140 154">
          {/* Small pot that blooms on 'success' */}
          <g>
            <path d="M12 122 L42 122 L38 144 L16 144 Z" fill={isDark ? '#7f4431' : '#d47a57'} />
            <path d="M27 122 Q27 104 27 94" stroke={leafColor} strokeWidth="3" fill="none" />
            <ellipse cx="20" cy="108" rx="7" ry="4" transform="rotate(-25 20 108)" fill={leafColor} />
            <ellipse cx="34" cy="106" rx="7" ry="4" transform="rotate(25 34 106)" fill={leafColor} />
            {state === 'success' && (
              <g>
                <circle cx="27" cy="90" r="7" fill="#f472b6" />
                <circle cx="27" cy="90" r="3" fill="#fde047" />
              </g>
            )}
          </g>

          {/* Leaf Antenna */}
          <g
            style={
              state === 'thinking'
                ? webAnim('gv-antenna-spin 2.2s linear infinite', animate, '84px 24px')
                : webAnim('gv-sway-med 3.6s ease-in-out infinite', animate, '84px 36px')
            }
          >
            <line
              x1="84"
              y1="38"
              x2={state === 'error' ? '72' : '84'}
              y2={state === 'error' ? '26' : '16'}
              stroke="#64748b"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <ellipse
              cx={state === 'error' ? '68' : '90'}
              cy={state === 'error' ? '24' : '14'}
              rx="10"
              ry="5.5"
              transform={`rotate(-25 ${state === 'error' ? 68 : 90} ${state === 'error' ? 24 : 14})`}
              fill={leafColor}
            />
            {isMs && (
              <ellipse
                cx={state === 'error' ? '76' : '78'}
                cy={state === 'error' ? '20' : '16'}
                rx="8"
                ry="4.5"
                transform={`rotate(24 ${state === 'error' ? 76 : 78} ${state === 'error' ? 20 : 16})`}
                fill="#f472b6"
              />
            )}
          </g>

          {/* Thinking floating dots */}
          {state === 'thinking' && (
            <g>
              <circle cx="110" cy="24" r="3" fill={glowColor} opacity="0.9" />
              <circle cx="120" cy="18" r="3.5" fill={glowColor} opacity="0.7" />
              <circle cx="130" cy="12" r="4" fill={glowColor} opacity="0.5" />
            </g>
          )}

          {/* Ears / Listening Glow */}
          <circle cx="51" cy="60" r="7" fill={state === 'listening' ? glowColor : bodyAccent} />
          <circle cx="117" cy="60" r="7" fill={state === 'listening' ? glowColor : bodyAccent} />

          {/* Rounded Robot Head */}
          <rect x="54" y="36" width="60" height="46" rx="20" fill={bodyColor} stroke={bodyAccent} strokeWidth="2" />
          <rect x="62" y="46" width="44" height="26" rx="11" fill={visorColor} />

          {/* Visor Eyes & Expression */}
          {state === 'error' ? (
            <g>
              <line x1="71" y1="56" x2="77" y2="62" stroke={glowColor} strokeWidth="2.4" strokeLinecap="round" />
              <line x1="77" y1="56" x2="71" y2="62" stroke={glowColor} strokeWidth="2.4" strokeLinecap="round" />
              <line x1="91" y1="56" x2="97" y2="62" stroke={glowColor} strokeWidth="2.4" strokeLinecap="round" />
              <line x1="97" y1="56" x2="91" y2="62" stroke={glowColor} strokeWidth="2.4" strokeLinecap="round" />
            </g>
          ) : (
            <g>
              <circle cx="74" cy="57" r="3.5" fill={glowColor} />
              <circle cx="94" cy="57" r="3.5" fill={glowColor} />
              {isMs && (
                <g>
                  <line x1="70" y1="53" x2="67" y2="50" stroke="#f9a8d4" strokeWidth="1.6" strokeLinecap="round" />
                  <line x1="98" y1="53" x2="101" y2="50" stroke="#f9a8d4" strokeWidth="1.6" strokeLinecap="round" />
                </g>
              )}
              {state === 'answering' || state === 'success' ? (
                <path d="M77 64 Q84 69 91 64" stroke={glowColor} strokeWidth="2.2" fill="none" strokeLinecap="round" />
              ) : (
                <line x1="79" y1="65" x2="89" y2="65" stroke={glowColor} strokeWidth="2" strokeLinecap="round" />
              )}
            </g>
          )}

          {/* Rounded Robot Torso */}
          <rect x="60" y="84" width="48" height="46" rx="16" fill={bodyColor} stroke={bodyAccent} strokeWidth="2" />
          <circle cx="84" cy="106" r="8" fill={glowColor} opacity="0.28" />
          <path d="M84 111 Q84 102 89 100 Q85 107 84 111 Z" fill={leafColor} />

          {/* Arms + Green Gloves + Small Watering Can */}
          <g style={state === 'answering' || state === 'success' ? webAnim('gv-arm-wave 2.2s ease-in-out infinite', animate, '60px 94px') : undefined}>
            <path d="M60 94 Q44 100 42 110" stroke={bodyAccent} strokeWidth="6" strokeLinecap="round" fill="none" />
            <circle cx="41" cy="112" r="5.5" fill={gloveColor} />
            <rect x="28" y="108" width="14" height="10" rx="3" fill="#3b82f6" />
            <line x1="28" y1="112" x2="21" y2="106" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" />
          </g>

          <path d="M108 94 Q122 102 120 114" stroke={bodyAccent} strokeWidth="6" strokeLinecap="round" fill="none" />
          <circle cx="120" cy="116" r="5.5" fill={gloveColor} />
        </svg>
      </div>
    </div>
  );
}
