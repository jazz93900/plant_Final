import React, { useState, useRef, useEffect } from 'react';
import {
  UploadCloud,
  Camera,
  RefreshCw,
  Zap,
  Trash2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Video,
  VideoOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTranslation } from '../context/I18nContext';
import { validateImageClientSide } from '../services/api';
import { REAL_BENCHMARK_SAMPLES } from '../services/benchmarkSamples';
import ViewfinderFrame from '../components/ViewfinderFrame';

export default function ScannerPage() {
  const { scanSpecimen, setScanSpecimen, clearScan, navigate } = useApp();
  const { t } = useTranslation();

  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [isPreparingDiagnosis, setIsPreparingDiagnosis] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [leafQuality, setLeafQuality] = useState(null);

  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const mediaStreamRef = useRef(null);

  // Stop camera stream on unmount
  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  const stopCameraStream = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const startCameraStream = async () => {
    setCameraError(null);
    clearScan();
    try {
      const constraints = {
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsCameraActive(true);
    } catch (err) {
      setCameraError('Unable to access device camera. Please check camera permissions or upload a photo.');
      setIsCameraActive(false);
    }
  };

  const handleCapturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `leaf_capture_${Date.now()}.jpg`, { type: 'image/jpeg' });
        const previewUrl = URL.createObjectURL(blob);
        setScanSpecimen({ file, previewUrl });
        stopCameraStream();
        validateImageClientSide(previewUrl).then(setLeafQuality);
      }
    }, 'image/jpeg', 0.9);
  };

  // File picker handler
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const processSelectedFile = (file) => {
    stopCameraStream();
    const previewUrl = URL.createObjectURL(file);
    setScanSpecimen({ file, previewUrl });
    validateImageClientSide(previewUrl).then(setLeafQuality);
  };

  // 1-Click Instant Demo Benchmark Leaves (Uses authentic botanical leaf photographs)
  const generateBenchmarkSample = async (conditionType) => {
    stopCameraStream();
    const dataUri = REAL_BENCHMARK_SAMPLES[conditionType];
    if (dataUri) {
      try {
        const res = await fetch(dataUri);
        const blob = await res.blob();
        const file = new File([blob], `${conditionType}_leaf_specimen.jpg`, { type: 'image/jpeg' });
        setScanSpecimen({ file, previewUrl: dataUri });
        setLeafQuality({ is_valid_leaf: true, reason: 'Authentic botanical leaf verified.' });
      } catch (err) {
        console.error('Failed to load benchmark sample:', err);
      }
    }
  };

  // Navigates strictly to the Triage page without rendering results here
  const handleProceedToTriage = () => {
    if (!scanSpecimen) return;
    setIsPreparingDiagnosis(true);
    setTimeout(() => {
      setIsPreparingDiagnosis(false);
      navigate('triage');
    }, 350);
  };

  return (
    <div className="scanner-page-container">
      <div className="scanner-page-inner">
        {/* Page Header */}
        <div className="scanner-header">
          <div className="scanner-badge-icon">🔬</div>
          <h1 className="scanner-title">{t('scanner.title')}</h1>
          <p className="scanner-subtitle">{t('scanner.subtitle')}</p>
        </div>

        {/* Camera / Upload Viewport with Viewfinder Frame */}
        <div className="scanner-viewport-card">
          <ViewfinderFrame isCameraActive={isCameraActive}>
            {isCameraActive ? (
              <div className="live-camera-wrap">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="live-video-element"
                />
                <div className="camera-controls-floating">
                  <button
                    type="button"
                    className="snap-photo-btn"
                    onClick={handleCapturePhoto}
                    aria-label={t('scanner.snapPhoto')}
                  >
                    <div className="snap-btn-inner" />
                  </button>
                  <button
                    type="button"
                    className="stop-cam-btn"
                    onClick={stopCameraStream}
                    aria-label={t('scanner.stopCamera')}
                  >
                    <VideoOff size={18} />
                    <span>{t('scanner.stopCamera')}</span>
                  </button>
                </div>
              </div>
            ) : scanSpecimen?.previewUrl ? (
              <div className="specimen-preview-wrap">
                <img
                  src={scanSpecimen.previewUrl}
                  alt="Captured Leaf Specimen"
                  className="specimen-preview-img"
                />
                <button
                  type="button"
                  className="retake-specimen-btn"
                  onClick={() => {
                    clearScan();
                    setLeafQuality(null);
                  }}
                  title={t('scanner.retake')}
                >
                  <Trash2 size={16} />
                  <span>{t('scanner.retake')}</span>
                </button>
                {leafQuality && (
                  <div style={{
                    marginTop: '0.75rem',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    background: leafQuality.is_valid_leaf ? '#f0fdf4' : '#fef2f2',
                    color: leafQuality.is_valid_leaf ? '#15803d' : '#b91c1c',
                    border: `1px solid ${leafQuality.is_valid_leaf ? '#bbf7d0' : '#fecaca'}`,
                  }}>
                    {leafQuality.is_valid_leaf ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                    <span>{leafQuality.reason}</span>
                  </div>
                )}
              </div>
            ) : (
              <div
                className={`dropzone-area ${dragActive ? 'drag-active' : ''}`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                role="button"
                tabIndex={0}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/jpeg,image/png,image/webp"
                  style={{ display: 'none' }}
                />
                <div className="dropzone-icon-circle">
                  <UploadCloud size={32} />
                </div>
                <h3 className="dropzone-title">{t('scanner.dragDrop')}</h3>
                <p className="dropzone-sub">{t('scanner.formats')}</p>

                <div className="dropzone-or-divider">
                  <span>{t('scanner.or')}</span>
                </div>

                <button
                  type="button"
                  className="open-camera-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    startCameraStream();
                  }}
                >
                  <Camera size={18} />
                  <span>{t('scanner.useCamera')}</span>
                </button>
              </div>
            )}
          </ViewfinderFrame>

          {cameraError && (
            <div className="scanner-alert-box error" role="alert">
              <AlertCircle size={16} />
              <span>{cameraError}</span>
            </div>
          )}

          {/* Quick 1-Click Test Samples */}
          <div className="quick-samples-wrapper">
            <span className="quick-samples-label">{t('scanner.benchmarksTitle')}</span>
            <div className="quick-samples-list">
              <button
                type="button"
                className="quick-sample-chip"
                onClick={() => generateBenchmarkSample('early_blight')}
              >
                {t('scanner.sampleEarlyBlight')}
              </button>
              <button
                type="button"
                className="quick-sample-chip"
                onClick={() => generateBenchmarkSample('late_blight')}
              >
                {t('scanner.sampleLateBlight')}
              </button>
              <button
                type="button"
                className="quick-sample-chip"
                onClick={() => generateBenchmarkSample('healthy')}
              >
                {t('scanner.sampleHealthy')}
              </button>
              <button
                type="button"
                className="quick-sample-chip"
                onClick={() => generateBenchmarkSample('apple_scab')}
              >
                🍎 Apple Scab
              </button>
              <button
                type="button"
                className="quick-sample-chip"
                onClick={() => generateBenchmarkSample('corn_rust')}
              >
                🌽 Corn Rust
              </button>
            </div>
          </div>

          {/* Primary Action Button: Navigates to Triage Survey (NO results on this page) */}
          <div className="scanner-action-dock">
            <button
              type="button"
              className="run-diagnosis-btn"
              disabled={!scanSpecimen || isPreparingDiagnosis}
              onClick={handleProceedToTriage}
            >
              {isPreparingDiagnosis ? (
                <>
                  <RefreshCw size={20} className="spin-icon" />
                  <span>{t('scanner.running')}</span>
                </>
              ) : (
                <>
                  <Zap size={20} />
                  <span>{t('scanner.runBtn')}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
