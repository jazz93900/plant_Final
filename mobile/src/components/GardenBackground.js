import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Image,
  StyleSheet,
  Animated,
  Platform,
  useWindowDimensions,
} from 'react-native';
import GardenCelestialLayer from './garden/GardenCelestialLayer';
import GardenFoliageLayers from './garden/GardenFoliageLayers';
import { ensureGardenWebStyles } from './garden/gardenStyles';
import {
  resolveGardenTokens,
  resolveWeatherMood,
  tokensToCssVars,
} from './garden/gardenTokens';

const GardenerCharacter = lazy(() => import('./garden/GardenerCharacter'));
const AgriBotMascot = lazy(() => import('./garden/AgriBotMascot'));
const AmbientParticles = lazy(() => import('./garden/AmbientParticles'));

const FALLBACK_IMAGE = require('../../assets/garden-fallback.webp');

function detectLowPower() {
  if (Platform.OS !== 'web' || typeof navigator === 'undefined') {
    return false;
  }
  const cores = navigator.hardwareConcurrency || 8;
  const mem = navigator.deviceMemory || 8;
  return cores <= 4 || mem <= 4;
}

/**
 * Full-viewport decorative animated garden background rendered once behind all routes.
 * Props:
 * - theme: "light" | "dark"
 * - scene: "home" | "auth" | "scanner" | "results" | "weather" | "help" | "agribot"
 */
export default function GardenBackground({
  theme = 'light',
  scene = 'home',
  weatherData = null,
  weatherRisk = null,
  diagnosisResults = null,
  agribotState = 'idle',
  mascotVariant = 'mr',
  useStaticFallback = false,
}) {
  const { width } = useWindowDimensions();
  const isNarrow = width < 640;
  const isWide = width >= 1200;

  const [reducedMotion, setReducedMotion] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const lowPower = useMemo(() => detectLowPower(), []);
  const sceneFade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    ensureGardenWebStyles();
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return undefined;

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReducedMotion(Boolean(mq?.matches));
    syncMotion();
    mq?.addEventListener?.('change', syncMotion);

    const onVis = () => setTabHidden(document.visibilityState === 'hidden');
    onVis();
    document.addEventListener('visibilitychange', onVis);

    return () => {
      mq?.removeEventListener?.('change', syncMotion);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  const tokens = useMemo(
    () =>
      resolveGardenTokens({
        theme,
        scene,
        weatherData,
        weatherRisk,
        diagnosisResults,
      }),
    [theme, scene, weatherData, weatherRisk, diagnosisResults]
  );

  const weatherMood = useMemo(
    () => resolveWeatherMood({ weatherData, weatherRisk, theme }),
    [weatherData, weatherRisk, theme]
  );

  // Sync per-scene and per-theme CSS custom properties on Web
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const vars = tokensToCssVars(tokens);
    const rootStyle = document.documentElement.style;
    Object.entries(vars).forEach(([k, v]) => rootStyle.setProperty(k, v));
  }, [tokens]);

  // Smooth 480ms cross-fade when switching scenes
  useEffect(() => {
    sceneFade.setValue(0.82);
    Animated.timing(sceneFade, {
      toValue: 1,
      duration: reducedMotion ? 250 : 480,
      useNativeDriver: true,
    }).start();
  }, [scene, reducedMotion, sceneFade]);

  const animate = !reducedMotion && !tabHidden && !useStaticFallback;

  const webAttrs =
    Platform.OS === 'web'
      ? {
          'aria-hidden': true,
          dataSet: {
            scene,
            theme,
            paused: tabHidden ? 'true' : 'false',
          },
        }
      : {};

  return (
    <View
      nativeID="agrivision-garden-bg"
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.root,
        Platform.OS === 'web' ? styles.webFixed : StyleSheet.absoluteFillObject,
      ]}
      {...webAttrs}
    >
      {useStaticFallback ? (
        <Image
          source={FALLBACK_IMAGE}
          style={[StyleSheet.absoluteFill, { opacity: theme === 'dark' ? 0.35 : 0.72 }]}
          resizeMode="cover"
        />
      ) : (
        <Animated.View
          pointerEvents="none"
          className={Platform.OS === 'web' ? 'gv-scene-layer' : undefined}
          style={[StyleSheet.absoluteFill, { opacity: sceneFade }]}
        >
          {/* Layer 1 & 2: Sky, Sun/Moon, Stars, Clouds */}
          <GardenCelestialLayer
            theme={theme}
            scene={scene}
            tokens={tokens}
            weatherMood={weatherMood}
            animate={animate}
            isNarrow={isNarrow}
            reducedMotion={reducedMotion}
          />

          {/* Layer 3-6: Horizon trees, Vines, Hanging planters, Plants, Bench */}
          <GardenFoliageLayers
            theme={theme}
            scene={scene}
            tokens={tokens}
            weatherMood={weatherMood}
            diagnosisResults={diagnosisResults}
            animate={animate}
            isNarrow={isNarrow}
            isWide={isWide}
          />

          {/* Layer 7: Gardener or AgriBot Mascot + Ambient Particles (lazy-loaded) */}
          <Suspense fallback={null}>
            {scene === 'agribot' ? (
              <AgriBotMascot
                theme={theme}
                mascotVariant={mascotVariant}
                state={agribotState}
                animate={animate}
                isNarrow={isNarrow}
              />
            ) : (
              <GardenerCharacter
                theme={theme}
                scene={scene}
                weatherMood={weatherMood}
                diagnosisResults={diagnosisResults}
                animate={animate}
                isNarrow={isNarrow}
              />
            )}

            <AmbientParticles
              theme={theme}
              scene={scene}
              weatherMood={weatherMood}
              animate={animate}
              lowPower={lowPower}
              isNarrow={isNarrow}
            />
          </Suspense>
        </Animated.View>
      )}

      {/* Readability Scrim between background and foreground UI */}
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: tokens.scrimColor,
            opacity: tokens.scrimOpacity ?? 0.52,
          },
          Platform.OS === 'web' && tokens.centerBlurPx
            ? { backdropFilter: `blur(${tokens.centerBlurPx}px)` }
            : null,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    zIndex: 0,
    overflow: 'hidden',
  },
  webFixed: {
    position: 'fixed',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
});
