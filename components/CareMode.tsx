import React, { useState, useEffect } from 'react';
import { ThemePalette } from '../types';
import { CloseIcon, WindIcon } from './icons';

const BREATHING_STEPS = [
  { text: 'Breathe in deeply...', duration: 4000 },
  { text: 'Hold your breath', duration: 4000 },
  { text: 'Breathe out slowly...', duration: 6000 },
];

interface CareModeProps {
  onClose: () => void;
  themePalette: ThemePalette;
}

export const CareMode: React.FC<CareModeProps> = ({ onClose, themePalette }) => {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setStepIndex((prevIndex) => (prevIndex + 1) % BREATHING_STEPS.length);
    }, BREATHING_STEPS[stepIndex].duration);

    return () => clearTimeout(timer);
  }, [stepIndex]);

  const themeClasses = {
      bgPulse1: themePalette.isDark ? `bg-${themePalette.accent}-500/20` : `bg-${themePalette.accent}-300/20`,
      bgPulse2: themePalette.isDark ? `bg-${themePalette.accent}-500/30` : `bg-${themePalette.accent}-300/30`,
      progressBar: `from-${themePalette.accent}-500 to-purple-500`,
  };

  return (
    <div className={`fixed inset-0 ${themePalette.isDark ? 'bg-stone-950/90' : 'bg-stone-100/90'} backdrop-blur-xl z-50 flex flex-col items-center justify-center p-4 text-center animate-fade-in`}>
      <button onClick={onClose} className={`absolute top-6 right-6 ${themePalette.textSecondary} hover:text-white transition-colors`}>
        <CloseIcon className="w-8 h-8" />
      </button>

      <div className="relative flex items-center justify-center w-48 h-48 mb-8">
        <div 
          className={`absolute inset-0 ${themeClasses.bgPulse1} rounded-full animate-pulse-slow`}
          style={{ animationDelay: '0.5s' }}
        ></div>
        <div 
          className={`absolute inset-2 ${themeClasses.bgPulse2} rounded-full animate-pulse-slow`}
        ></div>
         <WindIcon className={`w-16 h-16 ${themePalette.textHeading}`} />
      </div>

      <h2 className={`text-3xl ${themePalette.textHeading} font-light mb-4`}>Take a moment for yourself</h2>
      <p className={`${themePalette.text} text-xl w-full h-8 transition-opacity duration-500`}>
        {BREATHING_STEPS[stepIndex].text}
      </p>

       <div className={`w-full max-w-xs mt-8 overflow-hidden rounded-full ${themePalette.isDark ? 'bg-stone-800' : 'bg-stone-200'} h-2`}>
            <div
                key={stepIndex}
                className={`bg-gradient-to-r ${themeClasses.progressBar} h-2 animate-progress-bar`}
                style={{ animationDuration: `${BREATHING_STEPS[stepIndex].duration}ms`}}
             />
       </div>


      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes pulse-slow {
          0%, 100% { transform: scale(1); opacity: 0.5; }
          50% { transform: scale(1.05); opacity: 0.8; }
        }
        @keyframes progress-bar {
            from { width: 0%; }
            to { width: 100%; }
        }
        .animate-fade-in { animation: fade-in 0.5s ease-out forwards; }
        .animate-pulse-slow { animation: pulse-slow 5s infinite ease-in-out; }
        .animate-progress-bar { animation: progress-bar linear forwards; }
      `}</style>
    </div>
  );
};