import { Achievement, AchievementId, CycleData } from "../types";

export const ALL_ACHIEVEMENTS: Achievement[] = [
  { id: 'FIRST_LOG', name: 'First Step', description: 'You logged your first entry. Welcome!' },
  { id: 'STREAK_3_DAYS', name: 'Consistent Tracker', description: 'Logged data for 3 days in a row.' },
  { id: 'STREAK_7_DAYS', name: 'Dedicated Diarist', description: 'Logged data for 7 days in a row.' },
  { id: 'HYDRATION_HERO', name: 'Hydration Hero', description: 'Logged water intake on 5 different days.' },
  { id: 'SLEEP_SCHOLAR', name: 'Sleep Scholar', description: 'Logged sleep on 5 different days.' },
  { id: 'INSIGHTS_SEEKER', name: 'Insights Seeker', description: 'Generated your first AI insight.' },
  { id: 'MUSIC_LOVER', name: 'Music Lover', description: 'Generated a Cycle Soundtrack playlist.' },
  { id: 'COMMUNITY_CONNECTOR', name: 'Community Connector', description: 'Visited the Community Circles.' },
  { id: 'PROFILE_PRO', name: 'Profile Pro', description: 'Completed your user profile.' },
];

const getUniqueLogDays = (state: CycleData): Set<string> => {
    const dates = new Set<string>();
    state.symptomLogs.forEach(log => dates.add(log.date));
    state.moodLogs.forEach(log => dates.add(log.date));
    state.periodLogs.forEach(log => dates.add(log.date));
    state.nutrientLogs.forEach(log => dates.add(log.date));
    state.sexualActivityLogs.forEach(log => dates.add(log.date));
    state.healthMetricLogs.forEach(log => dates.add(log.date));
    state.hydrationLogs.forEach(log => dates.add(log.date));
    return dates;
};

const checkLoggingStreak = (logDays: Set<string>, streakLength: number): boolean => {
    if (logDays.size < streakLength) return false;

    const sortedDates = Array.from(logDays).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    for (let i = 0; i <= sortedDates.length - streakLength; i++) {
        let isStreak = true;
        for (let j = 0; j < streakLength - 1; j++) {
            const currentDay = new Date(sortedDates[i + j]);
            const nextDay = new Date(sortedDates[i + j + 1]);
            const diff = (currentDay.getTime() - nextDay.getTime()) / (1000 * 3600 * 24);
            if (diff !== 1) {
                isStreak = false;
                break;
            }
        }
        if (isStreak) return true;
    }
    return false;
};

// This function checks for achievements that have not yet been unlocked.
export const checkForNewAchievements = (state: CycleData, extraData?: { [key: string]: any }): AchievementId[] => {
  const newAchievements: AchievementId[] = [];
  const { unlockedAchievements } = state;
  const logDays = getUniqueLogDays(state);

  // First Log
  if (!unlockedAchievements.includes('FIRST_LOG') && logDays.size > 0) {
    newAchievements.push('FIRST_LOG');
  }

  // 3-Day Streak
  if (!unlockedAchievements.includes('STREAK_3_DAYS') && checkLoggingStreak(logDays, 3)) {
    newAchievements.push('STREAK_3_DAYS');
  }

  // 7-Day Streak
  if (!unlockedAchievements.includes('STREAK_7_DAYS') && checkLoggingStreak(logDays, 7)) {
    newAchievements.push('STREAK_7_DAYS');
  }

  // Hydration Hero
  if (!unlockedAchievements.includes('HYDRATION_HERO') && state.hydrationLogs.length >= 5) {
    newAchievements.push('HYDRATION_HERO');
  }

  // Sleep Scholar
  if (!unlockedAchievements.includes('SLEEP_SCHOLAR')) {
    const sleepDays = state.healthMetricLogs.filter(log => log.sleepHours !== undefined && log.sleepHours > 0).length;
    if (sleepDays >= 5) {
        newAchievements.push('SLEEP_SCHOLAR');
    }
  }

  // Profile Pro
  if (!unlockedAchievements.includes('PROFILE_PRO') && state.userProfile.name && state.userProfile.birthdate) {
    newAchievements.push('PROFILE_PRO');
  }

  // Feature-specific achievements based on extra data from the UI
  if (extraData) {
    if (!unlockedAchievements.includes('INSIGHTS_SEEKER') && extraData.generatedInsight) {
      newAchievements.push('INSIGHTS_SEEKER');
    }
    if (!unlockedAchievements.includes('MUSIC_LOVER') && extraData.generatedMusic) {
      newAchievements.push('MUSIC_LOVER');
    }
    if (!unlockedAchievements.includes('COMMUNITY_CONNECTOR') && extraData.visitedCommunity) {
      newAchievements.push('COMMUNITY_CONNECTOR');
    }
  }

  return newAchievements;
};
