import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Sprout,
  Home,
  Award,
  FlaskConical,
  Clock,
  HelpCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTranslation } from '../context/I18nContext';

export default function QuestionnairePage() {
  const { questionStep, navigate, saveProfile, gardeningProfile } = useApp();
  const { t } = useTranslation();

  // Multi-step state initialized with any existing profile or defaults
  const [answers, setAnswers] = useState(() => ({
    crops: gardeningProfile?.crops || ['Vegetables'],
    gardenLocation: gardeningProfile?.gardenLocation || 'Backyard / Garden Beds',
    experience: gardeningProfile?.experience || 'Intermediate',
    treatmentPref: gardeningProfile?.treatmentPref || 'organic',
    checkFrequency: gardeningProfile?.checkFrequency || 'Daily',
    helpPriorities: gardeningProfile?.helpPriorities || ['Disease & Pest Detection', 'Watering Guidance'],
  }));

  const [validationError, setValidationError] = useState('');

  // Questions configuration
  const questions = [
    // Q1: What do you grow? (Multi-select)
    {
      step: 1,
      id: 'crops',
      isMulti: true,
      title: t('questionnaire.q1.title'),
      subtitle: t('questionnaire.q1.subtitle'),
      icon: Sprout,
      options: [
        { id: 'Vegetables', label: t('questionnaire.q1.vegetables'), desc: t('questionnaire.q1.vegetablesDesc'), icon: '🍅' },
        { id: 'Fruits', label: t('questionnaire.q1.fruits'), desc: t('questionnaire.q1.fruitsDesc'), icon: '🍓' },
        { id: 'Flowers', label: t('questionnaire.q1.flowers'), desc: t('questionnaire.q1.flowersDesc'), icon: '🌹' },
        { id: 'Herbs', label: t('questionnaire.q1.herbs'), desc: t('questionnaire.q1.herbsDesc'), icon: '🌿' },
        { id: 'Indoor Plants', label: t('questionnaire.q1.indoor'), desc: t('questionnaire.q1.indoorDesc'), icon: '🪴' },
        { id: 'Field Crops', label: t('questionnaire.q1.field'), desc: t('questionnaire.q1.fieldDesc'), icon: '🌾' },
      ],
    },
    // Q2: Where do you garden? (Single select)
    {
      step: 2,
      id: 'gardenLocation',
      isMulti: false,
      title: t('questionnaire.q2.title'),
      subtitle: t('questionnaire.q2.subtitle'),
      icon: Home,
      options: [
        { id: 'Balcony / Railing', label: t('questionnaire.q2.balcony'), desc: t('questionnaire.q2.balconyDesc'), icon: '🪴' },
        { id: 'Terrace / Rooftop', label: t('questionnaire.q2.terrace'), desc: t('questionnaire.q2.terraceDesc'), icon: '☀️' },
        { id: 'Backyard / Garden Beds', label: t('questionnaire.q2.backyard'), desc: t('questionnaire.q2.backyardDesc'), icon: '🏡' },
        { id: 'Agricultural Farm', label: t('questionnaire.q2.farm'), desc: t('questionnaire.q2.farmDesc'), icon: '🚜' },
        { id: 'Indoors / Windowsill', label: t('questionnaire.q2.indoor'), desc: t('questionnaire.q2.indoorDesc'), icon: '🛋️' },
      ],
    },
    // Q3: Experience level (Single select)
    {
      step: 3,
      id: 'experience',
      isMulti: false,
      title: t('questionnaire.q3.title'),
      subtitle: t('questionnaire.q3.subtitle'),
      icon: Award,
      options: [
        { id: 'Beginner', label: t('questionnaire.q3.beginner'), desc: t('questionnaire.q3.beginnerDesc'), icon: '🌱' },
        { id: 'Intermediate', label: t('questionnaire.q3.intermediate'), desc: t('questionnaire.q3.intermediateDesc'), icon: '🌿' },
        { id: 'Expert', label: t('questionnaire.q3.expert'), desc: t('questionnaire.q3.expertDesc'), icon: '🌳' },
      ],
    },
    // Q4: Treatment preference (Single select)
    {
      step: 4,
      id: 'treatmentPref',
      isMulti: false,
      title: t('questionnaire.q4.title'),
      subtitle: t('questionnaire.q4.subtitle'),
      icon: FlaskConical,
      options: [
        { id: 'organic', label: t('questionnaire.q4.organic'), desc: t('questionnaire.q4.organicDesc'), icon: '🍃' },
        { id: 'mixed', label: t('questionnaire.q4.mixed'), desc: t('questionnaire.q4.mixedDesc'), icon: '⚖️' },
        { id: 'chemical', label: t('questionnaire.q4.chemical'), desc: t('questionnaire.q4.chemicalDesc'), icon: '🧪' },
      ],
    },
    // Q5: Frequency of inspection (Single select)
    {
      step: 5,
      id: 'checkFrequency',
      isMulti: false,
      title: t('questionnaire.q5.title'),
      subtitle: t('questionnaire.q5.subtitle'),
      icon: Clock,
      options: [
        { id: 'Daily', label: t('questionnaire.q5.daily'), desc: t('questionnaire.q5.dailyDesc'), icon: '🔍' },
        { id: 'Weekly', label: t('questionnaire.q5.weekly'), desc: t('questionnaire.q5.weeklyDesc'), icon: '📅' },
        { id: 'Occasionally', label: t('questionnaire.q5.occasional'), desc: t('questionnaire.q5.occasionalDesc'), icon: '⏱️' },
      ],
    },
    // Q6: What do you want help with most? (Multi-select)
    {
      step: 6,
      id: 'helpPriorities',
      isMulti: true,
      title: t('questionnaire.q6.title'),
      subtitle: t('questionnaire.q6.subtitle'),
      icon: HelpCircle,
      options: [
        { id: 'Disease & Pest Detection', label: t('questionnaire.q6.disease'), desc: t('questionnaire.q6.diseaseDesc'), icon: '🔬' },
        { id: 'Watering Guidance', label: t('questionnaire.q6.watering'), desc: t('questionnaire.q6.wateringDesc'), icon: '💧' },
        { id: 'Insects & Pests', label: t('questionnaire.q6.pests'), desc: t('questionnaire.q6.pestsDesc'), icon: '🐛' },
        { id: 'Fertilizer & Soil Nutrition', label: t('questionnaire.q6.fertilizer'), desc: t('questionnaire.q6.fertilizerDesc'), icon: '🌱' },
        { id: 'Microclimate Weather Alerts', label: t('questionnaire.q6.weather'), desc: t('questionnaire.q6.weatherDesc'), icon: '⛅' },
      ],
    },
  ];

  const currentQ = questions[questionStep - 1] || questions[0];
  const selectedValue = answers[currentQ.id];

  const handleOptionSelect = (optionId) => {
    setValidationError('');
    if (currentQ.isMulti) {
      const arr = Array.isArray(selectedValue) ? [...selectedValue] : [];
      const idx = arr.indexOf(optionId);
      if (idx >= 0) {
        if (arr.length > 1) {
          arr.splice(idx, 1);
        }
      } else {
        arr.push(optionId);
      }
      setAnswers((prev) => ({ ...prev, [currentQ.id]: arr }));
    } else {
      setAnswers((prev) => ({ ...prev, [currentQ.id]: optionId }));
    }
  };

  const isOptionSelected = (optionId) => {
    if (currentQ.isMulti) {
      return Array.isArray(selectedValue) && selectedValue.includes(optionId);
    }
    return selectedValue === optionId;
  };

  const handleNext = () => {
    // Validate that at least one selection is made
    if (currentQ.isMulti) {
      if (!Array.isArray(selectedValue) || selectedValue.length === 0) {
        setValidationError('Please select at least one option to continue.');
        return;
      }
    } else {
      if (!selectedValue) {
        setValidationError('Please select an option to continue.');
        return;
      }
    }

    if (questionStep < questions.length) {
      navigate('questionnaire', { step: questionStep + 1 });
    } else {
      // Save and finish
      saveProfile(answers);
    }
  };

  const handleBack = () => {
    setValidationError('');
    if (questionStep > 1) {
      navigate('questionnaire', { step: questionStep - 1 });
    } else {
      navigate('welcome');
    }
  };

  const progressPct = Math.round((questionStep / questions.length) * 100);

  return (
    <div className="questionnaire-page-container">
      {/* Subtle Background Ambiance */}
      <div className="q-nature-backdrop">
        <div className="gradient-blob blob-1" />
        <div className="gradient-blob blob-2" />
      </div>

      <div className="questionnaire-card-wrapper">
        {/* Progress Bar & Header */}
        <div className="q-progress-box">
          <div className="q-progress-header">
            <span className="q-step-badge">
              {t('questionnaire.stepOf', { current: questionStep, total: questions.length })}
            </span>
            <span className="q-progress-pct">{progressPct}% Completed</span>
          </div>
          <div className="q-progress-track">
            <div className="q-progress-bar" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        {/* Current Question Screen */}
        <div className="q-screen-card" key={currentQ.step}>
          <div className="q-title-section">
            <div className="q-icon-badge">
              <currentQ.icon size={24} />
            </div>
            <div>
              <h2 className="q-title">{currentQ.title}</h2>
              <p className="q-subtitle">{currentQ.subtitle}</p>
            </div>
          </div>

          {validationError && (
            <div className="q-validation-alert" role="alert">
              <span>⚠️</span>
              <span>{validationError}</span>
            </div>
          )}

          {/* Option Cards Grid */}
          <div className="q-options-grid">
            {currentQ.options.map((opt) => {
              const selected = isOptionSelected(opt.id);
              return (
                <div
                  key={opt.id}
                  className={`q-option-card ${selected ? 'selected' : ''}`}
                  onClick={() => handleOptionSelect(opt.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && handleOptionSelect(opt.id)}
                  aria-pressed={selected}
                >
                  <div className="q-card-icon">{opt.icon}</div>
                  <div className="q-card-body">
                    <h3 className="q-card-label">{opt.label}</h3>
                    <p className="q-card-desc">{opt.desc}</p>
                  </div>
                  <div className={`q-check-circle ${selected ? 'checked' : ''}`}>
                    {selected && <CheckCircle2 size={20} />}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Action Navigation Footer */}
          <div className="q-actions-footer">
            <button type="button" className="q-back-btn" onClick={handleBack}>
              <ArrowLeft size={18} />
              <span>{t('questionnaire.back')}</span>
            </button>

            <button type="button" className="q-next-btn" onClick={handleNext}>
              <span>
                {questionStep === questions.length ? t('questionnaire.finish') : t('questionnaire.next')}
              </span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
