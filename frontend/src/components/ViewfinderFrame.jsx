import React from 'react';
import { Camera, Sparkles } from 'lucide-react';
import { useTranslation } from '../context/I18nContext';

export default function ViewfinderFrame({ children, isCameraActive = false }) {
  const { t } = useTranslation();

  return (
    <div className={`viewfinder-container ${isCameraActive ? 'camera-live' : ''}`}>
      {/* Corner Brackets */}
      <div className="viewfinder-corner top-left" />
      <div className="viewfinder-corner top-right" />
      <div className="viewfinder-corner bottom-left" />
      <div className="viewfinder-corner bottom-right" />

      {/* Target Reticle in Center */}
      <div className="viewfinder-reticle">
        <div className="reticle-dot" />
      </div>

      {/* Embedded Child (Camera stream or uploaded image or dropzone) */}
      <div className="viewfinder-content">{children}</div>

      {/* Guidance Badge Overlay */}
      <div className="viewfinder-guide-pill">
        <Sparkles size={14} className="guide-sparkle" />
        <span>{t('scanner.viewfinderGuide')}</span>
      </div>
    </div>
  );
}
