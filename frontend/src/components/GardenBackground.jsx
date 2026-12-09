import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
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

function detectLowPower() {
  if (typeof navigator === 'undefined') return false;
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
  const [winWidth, setWinWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const isNarrow = winWidth < 640;
  const isWide = winWidth >= 1200;

  const [reducedMotion, setReducedMotion] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [sceneOpacity, setSceneOpacity] = useState(1);
  const lowPower = useMemo(() => detectLowPower(), []);

  useEffect(() => {
    ensureGardenWebStyles();
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const onResize = () => setWinWidth(window.innerWidth);
    window.addEventListener('resize', onResize);

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReducedMotion(Boolean(mq?.matches));
    syncMotion();
    mq?.addEventListener?.('change', syncMotion);

    const onVis = () => setTabHidden(document.visibilityState === 'hidden');
    onVis();
    document.addEventListener('visibilitychange', onVis);

    return () => {
      window.removeEventListener('resize', onResize);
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

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const vars = tokensToCssVars(tokens);
    const rootStyle = document.documentElement.style;
    Object.entries(vars).forEach(([k, v]) => rootStyle.setProperty(k, v));
  }, [tokens]);

  useEffect(() => {
    setSceneOpacity(0.82);
    const raf = requestAnimationFrame(() => setSceneOpacity(1));
    return () => cancelAnimationFrame(raf);
  }, [scene]);

  const animate = !reducedMotion && !tabHidden && !useStaticFallback;

  return (
    <div
      id="agrivision-garden-bg"
      aria-hidden="true"
      data-scene={scene}
      data-theme={theme}
      data-paused={tabHidden ? 'true' : 'false'}
    >
      {useStaticFallback ? (
        <img
          src="/garden-fallback.webp"
          alt=""
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: theme === 'dark' ? 0.35 : 0.72,
          }}
        />
      ) : (
        <div
          className="gv-scene-layer"
          style={{
            position: 'absolute',
            inset: 0,
            opacity: sceneOpacity,
            pointerEvents: 'none',
          }}
        >
          <GardenCelestialLayer
            theme={theme}
            scene={scene}
            tokens={tokens}
            weatherMood={weatherMood}
            animate={animate}
            isNarrow={isNarrow}
            reducedMotion={reducedMotion}
          />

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
        </div>
      )}

      {/* Readability Scrim between background and foreground UI */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          backgroundColor: tokens.scrimColor,
          opacity: tokens.scrimOpacity ?? 0.52,
          backdropFilter: tokens.centerBlurPx ? `blur(${tokens.centerBlurPx}px)` : undefined,
          WebkitBackdropFilter: tokens.centerBlurPx ? `blur(${tokens.centerBlurPx}px)` : undefined,
        }}
      />
    </div>
  );
}
