import React from 'react';
import { Achievement, AchievementId, ThemePalette } from '../types';
import { ALL_ACHIEVEMENTS } from '../utils/achievements';
import { CloseIcon, TrophyIcon } from './icons';

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  unlockedAchievements: AchievementId[];
  themePalette: ThemePalette;
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({ isOpen, onClose, unlockedAchievements, themePalette }) => {
  if (!isOpen) return null;
  
  const unlockedCount = unlockedAchievements.length;
  const totalCount = ALL_ACHIEVEMENTS.length;

  return (
    <div className="fixed inset-0 bg-stone-950/90 backdrop-blur-xl z-[100] flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div className={`${themePalette.panelBg} relative w-full max-w-md border ${themePalette.panelBorder} rounded-2xl shadow-2xl ${themePalette.accentShadow} p-6 sm:p-8 animate-slide-up`} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className={`absolute top-4 right-4 ${themePalette.textSecondary} hover:${themePalette.text} transition-colors`}>
          <CloseIcon className="w-6 h-6" />
        </button>

        <div className="text-center">
            <TrophyIcon className={`w-12 h-12 mx-auto ${themePalette.accentText} mb-2`} />
            <h2 className={`text-2xl font-light ${themePalette.textHeading}`}>Achievements</h2>
            <p className={`${themePalette.textSecondary} mt-1`}>
                You've unlocked {unlockedCount} of {totalCount} badges.
            </p>
        </div>
        
        <div className="mt-8 space-y-4 max-h-[60vh] overflow-y-auto pr-2">
          {ALL_ACHIEVEMENTS.map(achievement => {
            const isUnlocked = unlockedAchievements.includes(achievement.id);
            return (
              <div
                key={achievement.id}
                className={`flex items-center gap-4 p-4 rounded-lg border transition-opacity ${
                  isUnlocked
                    ? `${themePalette.isDark ? `bg-${themePalette.accent}-500/10` : `bg-${themePalette.accent}-100`} border-${themePalette.accent}-500/20`
                    : `${themePalette.subtleBg} ${themePalette.isDark ? 'border-stone-700/50' : 'border-stone-300/50'} opacity-60`
                }`}
              >
                <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${isUnlocked ? `${themePalette.isDark ? `bg-${themePalette.accent}-500/20` : `bg-${themePalette.accent}-200`}` : `${themePalette.isDark ? 'bg-stone-700' : 'bg-stone-200'}`}`}>
                    <TrophyIcon className={`w-6 h-6 ${isUnlocked ? `${themePalette.accentText}` : `${themePalette.textSecondary}`}`}/>
                </div>
                <div>
                  <h3 className={`font-semibold ${isUnlocked ? themePalette.text : themePalette.textSecondary}`}>{achievement.name}</h3>
                  <p className={`${themePalette.textSecondary}`}>{achievement.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
       <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slide-up {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
        .animate-slide-up { animation: slide-up 0.4s ease-out forwards; }
      `}</style>
    </div>
  );
};