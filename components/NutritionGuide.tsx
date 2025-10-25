import React, { useState } from 'react';
import { NutritionAdvice, SymptomLog, ThemePalette } from '../types';
import { getNutritionAdvice } from '../services/geminiService';

interface NutritionGuideProps {
  cyclePhase: string;
  recentSymptoms: SymptomLog[];
  themePalette: ThemePalette;
}

export const NutritionGuide: React.FC<NutritionGuideProps> = ({ cyclePhase, recentSymptoms, themePalette }) => {
  const [advice, setAdvice] = useState<NutritionAdvice | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    setAdvice(null);
    try {
      const result = await getNutritionAdvice(cyclePhase, recentSymptoms);
      setAdvice(result);
    } catch (err) {
      if ((err as Error).message === 'OFFLINE') {
        setError("This feature requires an internet connection. Please check yours and try again.");
      } else {
        setError("Sorry, I couldn't fetch your nutrition advice right now. Please try again later.");
      }
      console.error(err);
    }
    setIsLoading(false);
  };

  const loadingSkeleton = (
    <div className="animate-pulse space-y-4">
      <div className={`h-4 ${themePalette.isDark ? 'bg-stone-700' : 'bg-stone-300'} rounded w-3/4`}></div>
      <div className={`h-4 ${themePalette.isDark ? 'bg-stone-700' : 'bg-stone-300'} rounded w-1/2`}></div>
      <div className="mt-4 space-y-3">
          <div className={`h-6 ${themePalette.isDark ? 'bg-stone-700' : 'bg-stone-300'} rounded w-1/3`}></div>
          <div className={`${themePalette.subtleBg} p-3 rounded-lg h-12`}></div>
          <div className={`${themePalette.subtleBg} p-3 rounded-lg h-12`}></div>
      </div>
    </div>
  );

  if (isLoading) {
    return loadingSkeleton;
  }
  
  if (error) {
    return (
        <div className="text-center space-y-4">
            <p className="text-rose-400">{error}</p>
            <button onClick={handleGenerate} className={`w-full font-semibold py-2 px-4 rounded-lg transition-colors ${themePalette.buttonText} ${themePalette.accentBg} ${themePalette.accentBgHover}`}>
              Try Again
            </button>
        </div>
    )
  }
  
  if (advice) {
    return (
      <div className="space-y-6">
        <div>
          <h3 className={`text-lg font-medium ${themePalette.textHeading}`}>For Your {cyclePhase}</h3>
          <p className={`${themePalette.textSecondary} mt-1`}>{advice.phaseOverview}</p>
        </div>
        
        <div>
            <h4 className={`font-semibold ${themePalette.text} mb-2`}>Recommended Foods</h4>
            <ul className="space-y-2">
                {advice.recommendedFoods.map((food, index) => (
                    <li key={index} className={`p-3 ${themePalette.subtleBg} rounded-lg`}>
                        <p className={`font-medium ${themePalette.text}`}>{food.name}</p>
                        <p className={`text-sm ${themePalette.textSecondary}`}>{food.reason}</p>
                    </li>
                ))}
            </ul>
        </div>

        <div>
            <h4 className={`font-semibold ${themePalette.text} mb-2`}>Meal Idea</h4>
            <div className={`p-3 ${themePalette.subtleBg} rounded-lg`}>
                <p className={`font-medium ${themePalette.text}`}>{advice.mealIdea.title}</p>
                <p className={`text-sm ${themePalette.textSecondary}`}>{advice.mealIdea.description}</p>
            </div>
        </div>

        <div>
            <h4 className={`font-semibold ${themePalette.text} mb-2`}>Grocery Tips</h4>
            <ul className={`list-disc list-inside ${themePalette.textSecondary} space-y-1`}>
                {advice.groceryTips.map((tip, index) => <li key={index}>{tip}</li>)}
            </ul>
        </div>

        <button onClick={handleGenerate} className={`w-full mt-2 font-semibold py-2 px-4 rounded-lg transition-colors ${themePalette.buttonSecondaryBg} ${themePalette.buttonSecondaryBgHover} ${themePalette.isDark ? themePalette.buttonText : 'text-stone-800'}`}>
          Get New Advice
        </button>
      </div>
    );
  }

  return (
    <div className="text-center">
      <p className={`${themePalette.textSecondary} mb-4`}>Get personalized nutrition tips from EVA based on your current cycle phase and recent symptoms.</p>
      <button onClick={handleGenerate} disabled={isLoading} className={`w-full font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${themePalette.buttonText} ${themePalette.accentBg} ${themePalette.accentBgHover}`}>
        {isLoading ? 'Thinking...' : 'Get AI Nutrition Advice'}
      </button>
    </div>
  );
};