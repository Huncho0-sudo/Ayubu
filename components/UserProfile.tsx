import React, { useState } from 'react';
import { UserProfile as UserProfileType, CycleAction, ThemePalette } from '../types';
import { EditIcon, TrophyIcon } from './icons';

interface UserProfileProps {
  profile: UserProfileType;
  dispatch: React.Dispatch<CycleAction>;
  themePalette: ThemePalette;
  onOpenAchievements: () => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({ profile, dispatch, themePalette, onOpenAchievements }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: profile.name || '',
    birthdate: profile.birthdate || '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = () => {
    dispatch({ type: 'UPDATE_USER_PROFILE', payload: formData });
    setIsEditing(false);
  };

  const handleEdit = () => {
    setFormData({ name: profile.name || '', birthdate: profile.birthdate || '' });
    setIsEditing(true);
  };

  const calculateAge = (birthdate: string | undefined): string => {
    if (!birthdate) return 'N/A';
    const birthDate = new Date(birthdate + 'T00:00:00');
    if (isNaN(birthDate.getTime())) return 'N/A';

    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age.toString();
  };

  const inputClasses = `mt-1 w-full p-2 ${themePalette.inputBg} border ${themePalette.inputBorder} rounded-md ${themePalette.text} ${themePalette.focusRing}`;

  return (
    <div className="space-y-4">
      {isEditing ? (
        <div className="space-y-4">
          <div>
            <label htmlFor="name" className={`block text-sm font-medium ${themePalette.textSecondary}`}>Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className={inputClasses}
              placeholder="Your name"
            />
          </div>
          <div>
            <label htmlFor="birthdate" className={`block text-sm font-medium ${themePalette.textSecondary}`}>Birthdate</label>
            <input
              type="date"
              id="birthdate"
              name="birthdate"
              value={formData.birthdate}
              onChange={handleInputChange}
              className={inputClasses}
            />
          </div>
          <div className="flex gap-4">
            <button onClick={handleSave} className={`w-full ${themePalette.buttonText} font-semibold py-2 px-4 rounded-lg transition-colors ${themePalette.accentBg} ${themePalette.accentBgHover}`}>
              Save Profile
            </button>
            <button onClick={() => setIsEditing(false)} className={`w-full font-semibold py-2 px-4 rounded-lg transition-colors ${themePalette.buttonSecondaryBg} ${themePalette.buttonSecondaryBgHover} ${themePalette.isDark ? 'text-white' : 'text-stone-800'}`}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
            <div className="flex justify-between items-start">
                <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                    <div className={`text-sm ${themePalette.textSecondary}`}>Name</div>
                    <div className={`font-medium ${themePalette.textHeading}`}>{profile.name || 'Not set'}</div>

                    <div className={`text-sm ${themePalette.textSecondary}`}>Birthdate</div>
                    <div className={`font-medium ${themePalette.textHeading}`}>{profile.birthdate ? new Date(profile.birthdate + 'T00:00:00').toLocaleDateString() : 'Not set'}</div>
                    
                    <div className={`text-sm ${themePalette.textSecondary}`}>Age</div>
                    <div className={`font-medium ${themePalette.textHeading}`}>{calculateAge(profile.birthdate)}</div>
                </div>
              <button onClick={handleEdit} className={`p-2 ${themePalette.textSecondary} hover:${themePalette.text} transition-colors`}>
                <EditIcon className="w-5 h-5" />
              </button>
            </div>
             <button onClick={onOpenAchievements} className={`w-full flex items-center justify-center gap-2 font-semibold py-2 px-4 rounded-lg transition-colors ${themePalette.buttonSecondaryBg} ${themePalette.buttonSecondaryBgHover} ${themePalette.isDark ? 'text-white' : 'text-stone-800'}`}>
                <TrophyIcon className="w-5 h-5" />
                View Achievements
            </button>
        </div>
      )}
    </div>
  );
};