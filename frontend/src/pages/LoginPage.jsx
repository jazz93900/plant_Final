import React, { useState } from 'react';
import { Eye, EyeOff, Lock, Mail, User, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTranslation } from '../context/I18nContext';
import { validateEmail, validatePassword } from '../services/auth';

export default function LoginPage() {
  const { login, register, loginDemo } = useApp();
  const { t } = useTranslation();

  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    if (isSignUp && (!name || name.trim().length < 2)) {
      newErrors.name = t('auth.errNameRequired');
    }
    if (!validateEmail(email)) {
      newErrors.email = t('auth.errEmailInvalid');
    }
    if (!validatePassword(password)) {
      newErrors.password = t('auth.errPasswordShort');
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setErrors({});

    try {
      if (isSignUp) {
        await register(name, email, password);
      } else {
        await login(email, password);
      }
    } catch (err) {
      setErrors({ form: err.message || 'Authentication failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = () => {
    loginDemo();
  };

  return (
    <div className="auth-page-container">
      {/* Background Ambience */}
      <div className="auth-nature-backdrop">
        <div className="gradient-blob blob-1" />
        <div className="gradient-blob blob-2" />
      </div>

      <div className="auth-card-wrapper">
        <div className="auth-card">
          {/* Header */}
          <div className="auth-header">
            <div className="auth-badge-icon">🌿</div>
            <h2 className="auth-title">
              {isSignUp ? t('auth.signUpTitle') : t('auth.signInTitle')}
            </h2>
            <p className="auth-subtitle">{t('auth.subtitle')}</p>
          </div>

          {/* Form Level Error Alert */}
          {errors.form && (
            <div className="auth-error-banner" role="alert">
              <span>⚠️</span>
              <p>{errors.form}</p>
            </div>
          )}

          {/* Main Form */}
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {isSignUp && (
              <div className="form-group">
                <label className="form-label" htmlFor="fullName">
                  {t('auth.nameLabel')}
                </label>
                <div className={`input-wrap ${errors.name ? 'has-error' : ''}`}>
                  <User size={18} className="input-icon" />
                  <input
                    id="fullName"
                    type="text"
                    className="form-input"
                    placeholder={t('auth.namePlaceholder')}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: null }));
                    }}
                    autoComplete="name"
                  />
                </div>
                {errors.name && <span className="field-error-text">{errors.name}</span>}
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="emailAddress">
                {t('auth.emailLabel')}
              </label>
              <div className={`input-wrap ${errors.email ? 'has-error' : ''}`}>
                <Mail size={18} className="input-icon" />
                <input
                  id="emailAddress"
                  type="email"
                  className="form-input"
                  placeholder={t('auth.emailPlaceholder')}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: null }));
                  }}
                  autoComplete="email"
                />
              </div>
              {errors.email && <span className="field-error-text">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">
                {t('auth.passwordLabel')}
              </label>
              <div className={`input-wrap ${errors.password ? 'has-error' : ''}`}>
                <Lock size={18} className="input-icon" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder={t('auth.passwordPlaceholder')}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: null }));
                  }}
                  autoComplete={isSignUp ? 'new-password' : 'current-password'}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <span className="field-error-text">{errors.password}</span>}
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <span>{isSignUp ? t('auth.signUpBtn') : t('auth.signInBtn')}</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Toggle between Sign In and Sign Up */}
          <div className="auth-toggle-area">
            <button
              type="button"
              className="auth-toggle-btn"
              onClick={() => {
                setIsSignUp((prev) => !prev);
                setErrors({});
              }}
            >
              {isSignUp ? t('auth.toggleToSignIn') : t('auth.toggleToSignUp')}
            </button>
          </div>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          {/* 1-Click Instant Demo Login */}
          <button type="button" className="demo-login-btn" onClick={handleDemo}>
            <Sparkles size={16} />
            <span>{t('auth.demoLoginBtn')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
