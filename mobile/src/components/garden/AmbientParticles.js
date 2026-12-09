import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import Svg, { Path, Ellipse } from 'react-native-svg';
import { webAnim } from './gardenStyles';

const PETALS = [
  { id: 'p1', left: '16%', top: '20%', color: '#fbcfe8', delay: '0s', dur: '7.5s' },
  { id: 'p2', left: '34%', top: '14%', color: '#fef08a', delay: '1.8s', dur: '8.4s' },
  { id: 'p3', left: '64%', top: '22%', color: '#fbcfe8', delay: '3.1s', dur: '7.8s' },
  { id: 'p4', left: '80%', top: '16%', color: '#bbf7d0', delay: '0.9s', dur: '9.0s' },
  { id: 'p5', left: '48%', top: '28%', color: '#fde68a', delay: '4.2s', dur: '8.2s' },
];

const FIREFLIES = [
  { id: 'f1', left: '14%', bottom: '20%', delay: '0s' },
  { id: 'f2', left: '28%', bottom: '28%', delay: '1.1s' },
  { id: 'f3', left: '45%', bottom: '18%', delay: '2.2s' },
  { id: 'f4', left: '68%', bottom: '26%', delay: '0.7s' },
  { id: 'f5', left: '82%', bottom: '22%', delay: '1.7s' },
  { id: 'f6', left: '90%', bottom: '32%', delay: '2.8s' },
];

const RAINDROPS = [
  { id: 'r1', left: '10%', top: '14%', delay: '0s' },
  { id: 'r2', left: '22%', top: '8%', delay: '0.4s' },
  { id: 'r3', left: '35%', top: '18%', delay: '0.9s' },
  { id: 'r4', left: '48%', top: '10%', delay: '0.2s' },
  { id: 'r5', left: '60%', top: '15%', delay: '0.7s' },
  { id: 'r6', left: '72%', top: '6%', delay: '1.1s' },
  { id: 'r7', left: '84%', top: '14%', delay: '0.5s' },
  { id: 'r8', left: '92%', top: '20%', delay: '0.8s' },
];

export default function AmbientParticles({
  theme = 'light',
  scene = 'home',
  weatherMood,
  animate = true,
  lowPower = false,
  isNarrow = false,
}) {
  if (!animate) {
    return null;
  }

  const isDark = theme === 'dark';
  const isRainy = scene === 'weather' && Boolean(weatherMood?.isRainy);
  const limit = lowPower || isNarrow ? 3 : 6;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Raindrops for rainy Weather scene */}
      {isRainy &&
        RAINDROPS.slice(0, lowPower ? 4 : RAINDROPS.length).map((drop) => (
          <View
            key={drop.id}
            style={[
              styles.raindrop,
              {
                left: drop.left,
                top: drop.top,
                backgroundColor: isDark ? '#93c5fd' : '#60a5fa',
              },
              Platform.OS === 'web'
                ? webAnim(`gv-rain-fall 1.4s linear ${drop.delay} infinite`, animate, 'center center')
                : null,
            ]}
          />
        ))}

      {/* Light mode floating petals & butterfly */}
      {!isDark && !isRainy && (
        <>
          {PETALS.slice(0, limit).map((pt) => (
            <View
              key={pt.id}
              style={[
                styles.petal,
                {
                  left: pt.left,
                  top: pt.top,
                  backgroundColor: pt.color,
                },
                Platform.OS === 'web'
                  ? webAnim(`gv-petal-float ${pt.dur} ease-in-out ${pt.delay} infinite`, animate, 'center center')
                  : null,
              ]}
            />
          ))}

          {!lowPower && (scene === 'home' || scene === 'results') && (
            <View
              style={[
                styles.butterfly,
                Platform.OS === 'web'
                  ? webAnim('gv-butterfly 12s ease-in-out infinite', animate, 'center center')
                  : null,
              ]}
            >
              <Svg width={22} height={18} viewBox="0 0 22 18">
                <Ellipse cx="7" cy="7" rx="5" ry="6" transform="rotate(-18 7 7)" fill="#f472b6" opacity="0.85" />
                <Ellipse cx="15" cy="7" rx="5" ry="6" transform="rotate(18 15 7)" fill="#fbcfe8" opacity="0.9" />
                <Path d="M11 3 L11 15" stroke="#475569" strokeWidth="1.6" strokeLinecap="round" />
              </Svg>
            </View>
          )}
        </>
      )}

      {/* Dark mode fireflies */}
      {isDark &&
        !isRainy &&
        FIREFLIES.slice(0, limit).map((ff) => (
          <View
            key={ff.id}
            style={[
              styles.firefly,
              {
                left: ff.left,
                bottom: ff.bottom,
              },
              Platform.OS === 'web'
                ? webAnim(`gv-firefly 5.6s ease-in-out ${ff.delay} infinite`, animate, 'center center')
                : null,
            ]}
          />
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  petal: {
    position: 'absolute',
    width: 8,
    height: 5,
    borderRadius: 4,
    opacity: 0.8,
  },
  firefly: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#fde047',
  },
  raindrop: {
    position: 'absolute',
    width: 2,
    height: 14,
    borderRadius: 1,
    opacity: 0.65,
  },
  butterfly: {
    position: 'absolute',
    right: '24%',
    bottom: '26%',
  },
});
