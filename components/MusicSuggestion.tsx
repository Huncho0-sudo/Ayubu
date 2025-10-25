import React, { useState } from 'react';
import { MusicSuggestion as MusicSuggestionType, ThemePalette } from '../types';
import { getMusicSuggestion } from '../services/geminiService';
import { MusicIcon } from './icons';

interface MusicSuggestionProps {
  onGenerate: (extraData: { generatedMusic: boolean }) => Promise<void>;
  suggestion: MusicSuggestionType | null;
  isLoading: boolean;
  error: string | null;
  themePalette: ThemePalette;
}

export const MusicSuggestion: React.FC<MusicSuggestionProps> = ({ onGenerate, suggestion, isLoading, error, themePalette }) => {
  if (isLoading) {
    return (
      <div className="animate-pulse space-y-3">
        <div className={`h-5 ${themePalette.isDark ? 'bg-stone-700' : 'bg-stone-300'} rounded w-2/3`}></div>
        <div className={`h-4 ${themePalette.isDark ? 'bg-stone-700' : 'bg-stone-300'} rounded w-full`}></div>
        <div className={`h-4 ${themePalette.isDark ? 'bg-stone-700' : 'bg-stone-300'} rounded w-1/2`}></div>
        <div className={`h-10 ${themePalette.isDark ? 'bg-stone-700' : 'bg-stone-300'} rounded-lg mt-2`}></div>
      </div>
    );
  }

  if (error) {
    return (
        <div className="text-center">
            <p className="text-rose-400 mb-4">{error}</p>
            <button onClick={() => onGenerate({ generatedMusic: true })} className={`w-full ${themePalette.buttonText} font-semibold py-2 px-4 rounded-lg transition-colors ${themePalette.accentBg} ${themePalette.accentBgHover}`}>
                Try Again
            </button>
        </div>
    );
  }

  if (suggestion) {
    return (
      <div className="space-y-4">
        <div>
          <h3 className={`text-xl font-medium ${themePalette.textHeading}`}>{suggestion.playlistTitle}</h3>
          <p className={`${themePalette.textSecondary} mt-1`}>{suggestion.description}</p>
        </div>
        <ul className="space-y-2">
          {suggestion.songs.map((song, index) => (
            <li key={index} className={`flex items-center gap-3 p-2 ${themePalette.subtleBg} rounded-lg`}>
              <MusicIcon className={`w-5 h-5 ${themePalette.accentText} flex-shrink-0`} />
              <div>
                <p className={`font-medium ${themePalette.text}`}>{song.title}</p>
                <p className={`text-sm ${themePalette.textSecondary}`}>{song.artist}</p>
              </div>
            </li>
          ))}
        </ul>
        <button onClick={() => onGenerate({ generatedMusic: true })} className={`w-full mt-2 font-semibold py-2 px-4 rounded-lg transition-colors ${themePalette.buttonSecondaryBg} ${themePalette.buttonSecondaryBgHover} ${themePalette.isDark ? 'text-white' : 'text-stone-800'}`}>
          Suggest another
        </button>
      </div>
    );
  }

  return (
    <div className="text-center">
      <p className={`${themePalette.textSecondary} mb-4`}>Want a soundtrack for your day? Let EVA curate a playlist for you based on your cycle and mood.</p>
      <button onClick={() => onGenerate({ generatedMusic: true })} disabled={isLoading} className={`w-full ${themePalette.buttonText} font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${themePalette.accentBg} ${themePalette.accentBgHover}`}>
        {isLoading ? 'Thinking...' : 'Generate Playlist'}
      </button>
    </div>
  );
};