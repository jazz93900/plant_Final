/**
 * Injects lightweight GPU-composited CSS animations (transform & opacity only) on Web.
 * Honors prefers-reduced-motion and pauses when tab visibility changes.
 */
import { Platform } from 'react-native';

const STYLE_ELEMENT_ID = 'agrivision-garden-keyframes';

const GARDEN_CSS = `
@keyframes gv-sway-slow {
  0%, 100% { transform: rotate(-1.8deg) translateY(0px); }
  50% { transform: rotate(2.1deg) translateY(-1px); }
}
@keyframes gv-sway-med {
  0%, 100% { transform: rotate(-2.8deg); }
  50% { transform: rotate(3.2deg); }
}
@keyframes gv-sway-windy {
  0%, 100% { transform: rotate(-5.5deg) skewX(-2deg); }
  50% { transform: rotate(6.5deg) skewX(2.5deg); }
}
@keyframes gv-hang-swing {
  0%, 100% { transform: rotate(-2.2deg); }
  50% { transform: rotate(2.4deg); }
}
@keyframes gv-vine-sway {
  0%, 100% { transform: rotate(-1.5deg) translateX(0px); }
  50% { transform: rotate(2deg) translateX(3px); }
}
@keyframes gv-sun-pulse {
  0%, 100% { transform: scale(1); opacity: 0.85; }
  50% { transform: scale(1.08); opacity: 1; }
}
@keyframes gv-sun-rays {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
@keyframes gv-cloud-drift-1 {
  0% { transform: translateX(-8%); }
  50% { transform: translateX(8%); }
  100% { transform: translateX(-8%); }
}
@keyframes gv-cloud-drift-2 {
  0% { transform: translateX(10%); }
  50% { transform: translateX(-10%); }
  100% { transform: translateX(10%); }
}
@keyframes gv-twinkle {
  0%, 100% { opacity: 0.28; transform: scale(0.85); }
  50% { opacity: 1; transform: scale(1.15); }
}
@keyframes gv-firefly {
  0%, 100% { transform: translate(0px, 0px) scale(0.85); opacity: 0.25; }
  35% { transform: translate(12px, -16px) scale(1.15); opacity: 0.95; }
  70% { transform: translate(-9px, -8px) scale(0.95); opacity: 0.6; }
}
@keyframes gv-petal-float {
  0% { transform: translate(0px, -12px) rotate(0deg); opacity: 0; }
  15% { opacity: 0.85; }
  85% { opacity: 0.75; }
  100% { transform: translate(34px, 90px) rotate(140deg); opacity: 0; }
}
@keyframes gv-butterfly {
  0%, 100% { transform: translate(0px, 0px) rotate(-6deg); }
  25% { transform: translate(22px, -14px) rotate(6deg); }
  50% { transform: translate(40px, -4px) rotate(-4deg); }
  75% { transform: translate(18px, 8px) rotate(5deg); }
}
@keyframes gv-rain-fall {
  0% { transform: translateY(-20px) translateX(0px); opacity: 0; }
  15% { opacity: 0.65; }
  85% { opacity: 0.65; }
  100% { transform: translateY(110px) translateX(-12px); opacity: 0; }
}
@keyframes gv-breathe {
  0%, 100% { transform: translateY(0px) scaleY(1); }
  50% { transform: translateY(-1.8px) scaleY(1.012); }
}
@keyframes gv-water-can-cycle {
  0%, 18%, 82%, 100% { transform: translate(0px, 8px) rotate(0deg); }
  28%, 62% { transform: translate(-12px, -14px) rotate(-32deg); }
  72% { transform: translate(0px, 8px) rotate(0deg); }
}
@keyframes gv-water-droplets {
  0%, 24%, 68%, 100% { opacity: 0; transform: translate(0px, 0px); }
  34% { opacity: 0.92; transform: translate(-6px, 8px); }
  58% { opacity: 0.88; transform: translate(-18px, 28px); }
}
@keyframes gv-plant-perk {
  0%, 35%, 100% { transform: scaleY(1); }
  55% { transform: scaleY(1.06) translateY(-2px); }
}
@keyframes gv-arm-wave {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(-16deg); }
  50% { transform: rotate(10deg); }
  75% { transform: rotate(-12deg); }
}
@keyframes gv-antenna-spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
@keyframes gv-bot-float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-4px); }
}
@keyframes gv-bot-listen {
  0%, 100% { transform: rotate(-4deg) translateX(-3px); }
  50% { transform: rotate(-1deg) translateX(-5px); }
}
@keyframes gv-bot-shrug {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  30% { transform: translateY(2px) rotate(-4deg); }
  65% { transform: translateY(2px) rotate(4deg); }
}

#agrivision-garden-bg {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  transition: opacity 0.45s ease;
}
#agrivision-garden-bg * {
  pointer-events: none;
}
#agrivision-garden-bg .gv-scene-layer {
  transition: opacity 0.5s ease;
}
#agrivision-garden-bg .gv-celestial-sun,
#agrivision-garden-bg .gv-celestial-moon {
  transition: transform 1.5s cubic-bezier(0.22, 1, 0.36, 1), opacity 1.2s ease;
}
#agrivision-garden-bg[data-paused="true"] * {
  animation-play-state: paused !important;
}
@media (prefers-reduced-motion: reduce) {
  #agrivision-garden-bg * {
    animation: none !important;
  }
  #agrivision-garden-bg .gv-celestial-sun,
  #agrivision-garden-bg .gv-celestial-moon,
  #agrivision-garden-bg .gv-scene-layer {
    transition: opacity 0.35s ease !important;
  }
}
`;

let injected = false;

export function ensureGardenWebStyles() {
  if (Platform.OS !== 'web' || injected || typeof document === 'undefined') {
    return;
  }
  if (!document.getElementById(STYLE_ELEMENT_ID)) {
    const style = document.createElement('style');
    style.id = STYLE_ELEMENT_ID;
    style.textContent = GARDEN_CSS;
    document.head.appendChild(style);
  }
  injected = true;
}

export function webAnim(animationValue, enabled = true, origin = 'center bottom') {
  if (Platform.OS !== 'web' || !enabled) {
    return undefined;
  }
  return {
    animation: animationValue,
    transformOrigin: origin,
  };
}
