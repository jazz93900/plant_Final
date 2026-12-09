import React from 'react';
import { webAnim } from './gardenStyles';

export default function GardenFoliageLayers({
  theme = 'light',
  scene = 'home',
  tokens,
  weatherMood,
  diagnosisResults,
  animate = true,
  isNarrow = false,
  isWide = false,
}) {
  const isDark = theme === 'dark';
  const isWindy = Boolean(weatherMood?.isWindy);
  const isRainy = Boolean(weatherMood?.isRainy);
  const isAuth = scene === 'auth';
  const isScanner = scene === 'scanner';
  const isGreenhouse = scene === 'help' || scene === 'agribot';
  const isHealthyResult =
    scene === 'results' &&
    diagnosisResults &&
    diagnosisResults.success !== false &&
    diagnosisResults.is_leaf !== false &&
    diagnosisResults.is_healthy;

  const swayFast = isWindy ? 'gv-sway-windy 2.6s ease-in-out infinite' : 'gv-sway-med 4.8s ease-in-out infinite';
  const swaySlow = isWindy ? 'gv-sway-windy 3.2s ease-in-out infinite' : 'gv-sway-slow 6.4s ease-in-out infinite';
  const foliageOpacity = tokens.foliageOpacity ?? 0.94;

  return (
    <div style={{ ...layerFill, opacity: foliageOpacity }}>
      {/* 1. Far Blurred Green Trees on Horizon */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '30%', pointerEvents: 'none' }}>
        <svg width="100%" height="100%" viewBox="0 0 1440 240" preserveAspectRatio="none">
          <path
            d="M0 240 L0 120 Q90 48 180 110 Q270 35 370 98 Q470 50 560 112 Q670 30 780 96 Q890 44 1000 105 Q1110 38 1220 98 Q1330 48 1440 106 L1440 240 Z"
            fill={tokens.farTreeFill}
            opacity="0.72"
          />
          <path
            d="M0 240 L0 148 Q120 82 240 135 Q360 72 490 132 Q620 80 750 138 Q880 72 1020 134 Q1150 86 1290 128 Q1370 95 1440 136 L1440 240 Z"
            fill={tokens.farTreeSecondary}
            opacity="0.86"
          />
          <rect x="0" y="186" width="1440" height="54" fill={tokens.groundFill} />
        </svg>
      </div>

      {/* Cozy Greenhouse Frame for Help & AgriBot scenes */}
      {isGreenhouse && (
        <div style={layerFill}>
          <svg width="100%" height="100%" viewBox="0 0 1200 800" preserveAspectRatio="none">
            <line x1="0" y1="120" x2="600" y2="0" stroke={isDark ? '#334155' : '#94a3b8'} strokeWidth="6" opacity="0.28" />
            <line x1="1200" y1="120" x2="600" y2="0" stroke={isDark ? '#334155' : '#94a3b8'} strokeWidth="6" opacity="0.28" />
            <line x1="180" y1="0" x2="180" y2="800" stroke={isDark ? '#334155' : '#94a3b8'} strokeWidth="4" opacity="0.18" />
            <line x1="1020" y1="0" x2="1020" y2="800" stroke={isDark ? '#334155' : '#94a3b8'} strokeWidth="4" opacity="0.18" />
            <rect x="22" y="420" width="150" height="10" rx="4" fill={tokens.woodTone} opacity="0.78" />
            <rect x="22" y="510" width="150" height="10" rx="4" fill={tokens.woodTone} opacity="0.78" />
            <rect x="44" y="388" width="28" height="32" rx="4" fill={tokens.potTerracotta} opacity="0.88" />
            <circle cx="58" cy="380" r="14" fill={tokens.foliagePrimary} opacity="0.88" />
            <rect x="98" y="394" width="24" height="26" rx="4" fill={tokens.potPeriwinkle} opacity="0.88" />
            <path d="M110 394 Q100 374 112 368 Q122 376 110 394 Z" fill={tokens.foliageSecondary} />
            <rect x="54" y="482" width="30" height="28" rx="4" fill={tokens.potPeriwinkle} opacity="0.88" />
            <circle cx="69" cy="474" r="13" fill={tokens.foliageSecondary} />
            {isDark && (
              <g>
                <line x1="140" y1="0" x2="140" y2="88" stroke="#64748b" strokeWidth="2.5" />
                <circle cx="140" cy="100" r="24" fill="#fbbf24" opacity="0.22" />
                <rect x="129" y="86" width="22" height="28" rx="6" fill="#fef3c7" stroke="#b45309" strokeWidth="2" />
              </g>
            )}
          </svg>
        </div>
      )}

      {/* 2. Top-Edge Trailing Vines & Hanging Planters */}
      {!isAuth && (
        <>
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              ...webAnim('gv-vine-sway 5.6s ease-in-out infinite', animate, 'top left'),
            }}
          >
            <svg width={isNarrow ? 130 : 190} height={150} viewBox="0 0 190 150">
              <path d="M18 0 Q38 52 24 112" stroke={tokens.foliageAccent} strokeWidth="3.2" fill="none" />
              <path d="M62 0 Q76 42 58 88" stroke={tokens.foliageAccent} strokeWidth="2.6" fill="none" />
              <ellipse cx="34" cy="34" rx="14" ry="8" transform="rotate(-24 34 34)" fill={tokens.foliagePrimary} />
              <ellipse cx="18" cy="64" rx="15" ry="9" transform="rotate(20 18 64)" fill={tokens.foliageSecondary} />
              <ellipse cx="34" cy="96" rx="13" ry="8" transform="rotate(-18 34 96)" fill={tokens.foliagePrimary} />
              <ellipse cx="68" cy="48" rx="12" ry="7" transform="rotate(18 68 48)" fill={tokens.foliageSecondary} />
              <ellipse cx="56" cy="78" rx="11" ry="7" transform="rotate(-22 56 78)" fill={tokens.foliagePrimary} />
            </svg>
          </div>

          {!isNarrow && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: '22%',
                ...webAnim('gv-hang-swing 6.2s ease-in-out infinite', animate, 'top center'),
              }}
            >
              <svg width={116} height={164} viewBox="0 0 116 164">
                <line x1="58" y1="0" x2="26" y2="74" stroke={tokens.woodShadow} strokeWidth="2" />
                <line x1="58" y1="0" x2="90" y2="74" stroke={tokens.woodShadow} strokeWidth="2" />
                <path d="M22 74 L94 74 L82 108 Q58 116 34 108 Z" fill={tokens.woodTone} />
                <circle cx="38" cy="68" r="16" fill={tokens.foliagePrimary} />
                <circle cx="58" cy="62" r="20" fill={tokens.foliageSecondary} />
                <circle cx="78" cy="68" r="16" fill={tokens.foliagePrimary} />
                <circle cx="42" cy="64" r="8" fill={tokens.flowerPink} />
                <circle cx="58" cy="54" r="9" fill={tokens.flowerPetal} />
                <circle cx="74" cy="65" r="8" fill={tokens.flowerPink} />
                <circle cx="60" cy="70" r="7" fill={tokens.flowerPink} />
                <path d="M36 92 Q24 122 30 142" stroke={tokens.foliageAccent} strokeWidth="2.4" fill="none" />
                <ellipse cx="28" cy="128" rx="8" ry="5" fill={tokens.foliageSecondary} />
              </svg>
            </div>
          )}

          <div
            style={{
              position: 'absolute',
              top: 0,
              right: isNarrow ? '4%' : '8%',
              ...webAnim('gv-hang-swing 5.8s ease-in-out 1.2s infinite', animate, 'top center'),
            }}
          >
            <svg width={isNarrow ? 88 : 112} height={158} viewBox="0 0 112 158">
              <line x1="56" y1="0" x2="56" y2="34" stroke="#e2d5c3" strokeWidth="2.5" />
              <line x1="56" y1="34" x2="34" y2="78" stroke="#e2d5c3" strokeWidth="2" />
              <line x1="56" y1="34" x2="78" y2="78" stroke="#e2d5c3" strokeWidth="2" />
              <path d="M32 76 L80 76 L72 108 Q56 114 40 108 Z" fill={tokens.potTerracotta} />
              <path d="M34 76 Q56 44 78 76 Z" fill={tokens.foliagePrimary} />
              <path d="M40 82 Q24 114 32 142" stroke={tokens.foliageAccent} strokeWidth="2.2" fill="none" />
              <path d="M72 82 Q88 112 80 138" stroke={tokens.foliageAccent} strokeWidth="2.2" fill="none" />
              <ellipse cx="28" cy="116" rx="9" ry="5.5" transform="rotate(-20 28 116)" fill={tokens.foliageSecondary} />
              <ellipse cx="82" cy="118" rx="9" ry="5.5" transform="rotate(20 82 118)" fill={tokens.foliageSecondary} />
            </svg>
          </div>
        </>
      )}

      {/* Macro framing leaves for Scanner scene */}
      {isScanner && (
        <div style={layerFill}>
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              ...webAnim(swaySlow, animate, 'bottom left'),
            }}
          >
            <svg width={180} height={240} viewBox="0 0 180 240">
              <path d="M-10 240 C10 120 85 45 162 24 C140 118 82 195 -10 240 Z" fill={tokens.foliagePrimary} opacity="0.58" />
              <path d="M-4 235 L146 34" stroke={tokens.foliageAccent} strokeWidth="3" opacity="0.65" />
            </svg>
          </div>
          <div
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              ...webAnim(swayFast, animate, 'top right'),
            }}
          >
            <svg width={170} height={210} viewBox="0 0 170 210">
              <path d="M180 0 C110 24 46 88 20 180 C95 162 152 104 180 0 Z" fill={tokens.foliageSecondary} opacity="0.52" />
            </svg>
          </div>
        </div>
      )}

      {/* 3. Foreground Wooden Bench */}
      {!isNarrow && !isAuth && !isGreenhouse && (
        <div style={{ position: 'absolute', bottom: 16, left: '26%', opacity: 0.9, pointerEvents: 'none' }}>
          <svg width={isWide ? 360 : 280} height={140} viewBox="0 0 360 140">
            <rect x="22" y="76" width="316" height="14" rx="5" fill={tokens.woodTone} />
            <rect x="22" y="90" width="316" height="6" rx="2" fill={tokens.woodShadow} />
            <rect x="44" y="96" width="16" height="44" rx="3" fill={tokens.woodShadow} />
            <rect x="300" y="96" width="16" height="44" rx="3" fill={tokens.woodShadow} />
            <path d="M62 46 L104 46 L98 76 L68 76 Z" fill={tokens.potPeriwinkle} />
            <circle cx="83" cy="36" r="20" fill={tokens.foliagePrimary} />
            <ellipse cx="68" cy="64" rx="9" ry="5" fill={tokens.foliageSecondary} />
            <path d="M148 54 L184 54 L179 76 L153 76 Z" fill={tokens.potTerracotta} />
            <path d="M154 54 Q166 28 178 54 Z" fill={tokens.foliageSecondary} />
            <path d="M148 54 Q154 34 164 54 Z" fill={tokens.foliagePrimary} />
            <path d="M168 54 Q178 34 184 54 Z" fill={tokens.foliageAccent} />
          </svg>
        </div>
      )}

      {/* 4. Bottom-Left Corner Cluster */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          pointerEvents: 'none',
          ...webAnim(isRainy ? 'gv-sway-slow 5s ease-in-out infinite' : swaySlow, animate, 'bottom left'),
        }}
      >
        <svg width={isNarrow ? 155 : 240} height={isNarrow ? 185 : 250} viewBox="0 0 240 250">
          <path d="M28 190 C10 112 52 54 106 62 C136 68 148 122 108 184 Z" fill={tokens.foliageAccent} opacity="0.9" />
          <path d="M90 190 C84 114 134 68 182 86 C206 96 196 154 148 190 Z" fill={tokens.foliagePrimary} opacity="0.92" />
          <path d="M36 184 Q24 104 42 52 Q56 106 54 184 Z" fill={tokens.foliageSecondary} />
          <path d="M52 184 Q56 88 72 34 Q82 96 72 184 Z" fill={tokens.foliagePrimary} />
          <path d="M70 184 Q86 112 96 68 Q102 124 88 184 Z" fill={tokens.foliageSecondary} />
          <path d="M30 184 L96 184 L86 242 L40 242 Z" fill={tokens.potPeriwinkle} />
          <rect x="25" y="176" width="76" height="12" rx="4" fill={tokens.potPeriwinkle} />
          <path d="M120 198 L168 198 L161 242 L127 242 Z" fill={tokens.potTerracotta} />
          <rect x="116" y="192" width="56" height="9" rx="3" fill={tokens.potTerracotta} />
          <ellipse cx="144" cy="184" rx="22" ry="12" fill={tokens.foliageSecondary} />
          <ellipse cx="134" cy="178" rx="12" ry="8" fill={tokens.foliagePrimary} />
          <ellipse cx="154" cy="178" rx="12" ry="8" fill={tokens.foliagePrimary} />
          {isHealthyResult && (
            <g>
              <circle cx="128" cy="166" r="7" fill={tokens.flowerPink} />
              <circle cx="158" cy="164" r="6" fill={tokens.flowerPetal} />
            </g>
          )}
        </svg>
      </div>

      {/* 5. Bottom-Right Sapling + Pothos Cluster */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          right: 0,
          pointerEvents: 'none',
          ...webAnim(
            scene === 'home' && !isDark ? 'gv-plant-perk 8s ease-in-out infinite' : swayFast,
            animate,
            'bottom right'
          ),
        }}
      >
        <svg width={isNarrow ? 135 : 210} height={isNarrow ? 175 : 235} viewBox="0 0 210 235">
          <path d="M108 182 Q112 126 108 78" stroke={tokens.woodShadow} strokeWidth="5" strokeLinecap="round" fill="none" />
          <ellipse cx="88" cy="108" rx="22" ry="11" transform="rotate(-28 88 108)" fill={tokens.foliagePrimary} />
          <ellipse cx="128" cy="102" rx="22" ry="11" transform="rotate(26 128 102)" fill={tokens.foliageSecondary} />
          <ellipse cx="108" cy="70" rx="18" ry="26" fill={tokens.foliagePrimary} />
          <path d="M76 178 L140 178 L130 228 L86 228 Z" fill={tokens.potTerracotta} />
          <rect x="71" y="170" width="74" height="11" rx="4" fill={tokens.potTerracotta} />
          <ellipse cx="170" cy="154" rx="20" ry="12" transform="rotate(-25 170 154)" fill={tokens.foliageAccent} />
          <ellipse cx="182" cy="184" rx="22" ry="13" transform="rotate(14 182 184)" fill={tokens.foliageSecondary} />
          {isHealthyResult && (
            <g>
              <circle cx="92" cy="84" r="6" fill="#fde047" />
              <circle cx="132" cy="86" r="6.5" fill={tokens.flowerPink} />
            </g>
          )}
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
