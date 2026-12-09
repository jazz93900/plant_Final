import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect, Line, G } from 'react-native-svg';
import { webAnim } from './gardenStyles';

/**
 * Watercolor flat-illustrated Gardener character:
 * - Black bob hair, grey tee, navy dungarees, green gloves
 * - Adapts pose and props per theme (light vs dark) and active scene
 */
export default function GardenerCharacter({
  theme = 'light',
  scene = 'home',
  weatherMood,
  diagnosisResults,
  animate = true,
  isNarrow = false,
}) {
  if (scene === 'agribot') {
    return null;
  }

  const isDark = theme === 'dark';
  const isAuth = scene === 'auth';
  const isScanner = scene === 'scanner';
  const isResults = scene === 'results';
  const isWeather = scene === 'weather';
  const isHelp = scene === 'help';

  const isHealthyResult =
    isResults &&
    diagnosisResults &&
    diagnosisResults.success !== false &&
    diagnosisResults.is_leaf !== false &&
    diagnosisResults.is_healthy;

  const isConcernedResult =
    isResults &&
    diagnosisResults &&
    diagnosisResults.success !== false &&
    diagnosisResults.is_leaf !== false &&
    !diagnosisResults.is_healthy;

  const scale = isAuth ? (isNarrow ? 0.62 : 0.72) : isNarrow ? 0.74 : 0.94;
  const skinColor = '#eab696';
  const hairColor = '#1e2430';
  const teeColor = isDark ? '#64748b' : '#94a3b8';
  const dungareeColor = isDark ? '#172554' : '#1e3a8a';
  const gloveColor = isDark ? '#15803d' : '#22c55e';
  const canColor = isDark ? '#60a5fa' : '#3b82f6';

  const showWatering = scene === 'home' && !isDark;
  const showNightCalm = scene === 'home' && isDark;
  const showUmbrella = isWeather && weatherMood?.isRainy;
  const showMagnifier = isScanner;
  const showPorchTea = isHelp;
  const showWave = isAuth || isHelp;

  return (
    <View
      pointerEvents="none"
      style={[
        styles.wrap,
        {
          right: isNarrow ? 54 : 112,
          bottom: isAuth ? 10 : 14,
          transform: [{ scale }],
        },
      ]}
    >
      {/* Porch table + tea cup for Help & Support scene */}
      {showPorchTea && (
        <View style={styles.porchTable}>
          <Svg width={120} height={84} viewBox="0 0 120 84">
            <Rect x="12" y="34" width="96" height="9" rx="4" fill={isDark ? '#5c412d' : '#b78458'} />
            <Rect x="26" y="43" width="10" height="40" rx="2" fill={isDark ? '#422e20' : '#95653e'} />
            <Rect x="84" y="43" width="10" height="40" rx="2" fill={isDark ? '#422e20' : '#95653e'} />
            {/* Tea cup + saucer */}
            <Ellipse cx="44" cy="33" rx="12" ry="3" fill="#e2e8f0" />
            <Path d="M36 22 L52 22 L49 32 L39 32 Z" fill="#fef3c7" />
            <Path d="M52 24 Q57 24 57 28 Q57 31 51 31" stroke="#fef3c7" strokeWidth="2" fill="none" />
            {/* Small watering can on table */}
            <Rect x="68" y="20" width="22" height="14" rx="3" fill={canColor} />
            <Line x1="68" y1="26" x2="58" y2="18" stroke={canColor} strokeWidth="3" strokeLinecap="round" />
          </Svg>
        </View>
      )}

      {/* Main Gardener body with gentle breathing */}
      <View style={Platform.OS === 'web' ? webAnim('gv-breathe 4.4s ease-in-out infinite', animate, 'bottom center') : undefined}>
        <Svg width={150} height={170} viewBox="0 0 150 170">
          {/* Rain umbrella when rainy */}
          {showUmbrella && (
            <G>
              <Line x1="48" y1="28" x2="48" y2="108" stroke="#475569" strokeWidth="3" />
              <Path d="M6 38 Q48 -4 96 38 Z" fill="#38bdf8" opacity="0.9" />
            </G>
          )}

          {/* Kneeling legs / navy dungarees */}
          <Path d="M46 132 Q42 152 62 154 L106 154 Q112 142 94 136 L74 126 Z" fill={dungareeColor} />
          {/* Torso: grey tee + navy dungarees bib & straps */}
          <Path d="M56 76 Q76 70 96 78 L98 130 L52 130 Z" fill={teeColor} />
          <Rect x="60" y="90" width="32" height="40" rx="5" fill={dungareeColor} />
          <Line x1="64" y1="76" x2="64" y2="92" stroke={dungareeColor} strokeWidth="5" />
          <Line x1="88" y1="76" x2="88" y2="92" stroke={dungareeColor} strokeWidth="5" />

          {/* Head + Black Bob Hair */}
          <Circle cx="76" cy="50" r="19" fill={hairColor} />
          <Circle cx="75" cy="52" r="14" fill={skinColor} />
          {/* Bob hair bangs & side framing */}
          <Path d="M57 50 Q58 30 76 30 Q94 30 95 50 Q94 64 89 65 Q87 46 76 42 Q64 46 62 65 Q57 63 57 50 Z" fill={hairColor} />

          {/* Facial expression */}
          <Circle cx="70" cy="53" r="1.6" fill="#1e293b" />
          <Circle cx="81" cy="53" r="1.6" fill="#1e293b" />
          {isConcernedResult ? (
            <Path d="M71 61 Q75.5 58 80 61" stroke="#7c2d12" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          ) : (
            <Path d="M70 59 Q75.5 63.5 81 59" stroke="#7c2d12" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          )}

          {/* Left Arm / Green Glove */}
          <G
            style={
              Platform.OS === 'web' && showWave
                ? webAnim('gv-arm-wave 2.6s ease-in-out infinite', animate, '58px 86px')
                : undefined
            }
          >
            <Path
              d={showWave ? 'M58 86 Q36 74 34 52' : 'M58 86 Q44 102 44 114'}
              stroke={teeColor}
              strokeWidth="8"
              strokeLinecap="round"
              fill="none"
            />
            <Circle cx={showWave ? 34 : 44} cy={showWave ? 50 : 116} r="6.5" fill={gloveColor} />
          </G>

          {/* Right Arm / Green Glove */}
          <Path
            d={isHealthyResult ? 'M94 86 Q116 74 118 58' : 'M94 86 Q110 100 112 114'}
            stroke={teeColor}
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
          />
          <Circle cx={isHealthyResult ? 118 : 112} cy={isHealthyResult ? 56 : 116} r="6.5" fill={gloveColor} />
          {/* Thumbs up accent on healthy result */}
          {isHealthyResult && (
            <Line x1="118" y1="53" x2="118" y2="44" stroke={gloveColor} strokeWidth="4" strokeLinecap="round" />
          )}

          {/* Magnifying glass in Scanner scene */}
          {showMagnifier && (
            <G>
              <Line x1="44" y1="114" x2="26" y2="96" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
              <Circle cx="20" cy="90" r="11" fill="rgba(186, 230, 253, 0.45)" stroke="#334155" strokeWidth="3" />
            </G>
          )}

          {/* Night calm activity: small lantern + shears */}
          {showNightCalm && (
            <G>
              <Circle cx="36" cy="116" r="18" fill="#fbbf24" opacity="0.28" />
              <Rect x="29" y="106" width="14" height="18" rx="4" fill="#fef3c7" stroke="#b45309" strokeWidth="2" />
              {/* Small shears in right hand */}
              <Line x1="112" y1="116" x2="126" y2="108" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
              <Line x1="112" y1="116" x2="124" y2="122" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
            </G>
          )}

          {/* Daytime Watering Loop: animated watering can & arcing droplets */}
          {showWatering && (
            <G>
              <G
                style={
                  Platform.OS === 'web'
                    ? webAnim('gv-water-can-cycle 8s ease-in-out infinite', animate, '114px 124px')
                    : undefined
                }
              >
                <Rect x="108" y="114" width="24" height="18" rx="4" fill={canColor} />
                <Path d="M132 116 Q142 116 142 124 Q142 130 132 130" stroke={canColor} strokeWidth="3" fill="none" />
                <Line x1="108" y1="120" x2="94" y2="112" stroke={canColor} strokeWidth="4" strokeLinecap="round" />
              </G>
              <G
                style={
                  Platform.OS === 'web'
                    ? webAnim('gv-water-droplets 8s ease-in-out infinite', animate, '92px 114px')
                    : undefined
                }
              >
                <Circle cx="88" cy="116" r="2.3" fill="#38bdf8" />
                <Circle cx="80" cy="126" r="2.1" fill="#7dd3fc" />
                <Circle cx="72" cy="138" r="2.4" fill="#38bdf8" />
                <Circle cx="84" cy="142" r="1.9" fill="#bae6fd" />
              </G>
            </G>
          )}
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
  },
  porchTable: {
    position: 'absolute',
    left: -74,
    bottom: 0,
  },
});
