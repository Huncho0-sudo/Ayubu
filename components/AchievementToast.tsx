import React, { useEffect } from 'react';
import { Achievement, ThemePalette } from '../types';
import { TrophyIcon } from './icons';

interface AchievementToastProps {
  achievement: Achievement;
  onClose: () => void;
  themePalette: ThemePalette;
}

export const AchievementToast: React.FC<AchievementToastProps> = ({ achievement, onClose, themePalette }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000); // Auto-dismiss after 5 seconds
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div 
      className={`fixed bottom-24 right-4 sm:right-6 md:right-8 text-white p-4 rounded-xl shadow-2xl shadow-${themePalette.accent}-900/40 w-full max-w-sm z-[200] animate-slide-in-up ${themePalette.toastGradient}`}
      role="alert"
      aria-live="assertive"
    >
      <div className="flex items-start gap-4">
        <div className="bg-white/20 p-2 rounded-full">
          <TrophyIcon className="w-6 h-6" />
        </div>
        <div>
          <p className="font-bold text-lg">Achievement Unlocked!</p>
          <p className="text-sm opacity-90">{achievement.name}: {achievement.description}</p>
        </div>
        <button onClick={onClose} className="ml-auto text-white/70 hover:text-white">&times;</button>
      </div>
      <style>{`
        @keyframes slide-in-up {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-slide-in-up { animation: slide-in-up 0.5s cubic-bezier(0.25, 1, 0.5, 1) forwards; }
      `}</style>
    </div>
  );
};