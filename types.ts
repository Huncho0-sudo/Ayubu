export enum FlowLevel {
  None = 'None',
  Light = 'Light',
  Medium = 'Medium',
  Heavy = 'Heavy',
}

export enum Mood {
  Happy = '😊',
  Sad = '😢',
  Angry = '😠',
  Anxious = '😟',
  Energized = '⚡️',
  Tired = '😴',
}

export enum SexualActivityType {
    Protected = 'Protected',
    Unprotected = 'Unprotected',
    HighLibido = 'High Libido',
}

export interface SymptomLog {
  date: string;
  symptoms: string[];
}

export interface PeriodDayLog {
  date: string;
  flow: FlowLevel;
}

export interface MoodLog {
    date: string;
    mood: Mood;
}

export interface SexualActivityLog {
    date: string;
    activity: SexualActivityType;
}

export interface Cycle {
  startDate: string;
  endDate?: string;
}

export interface MusicSuggestion {
  playlistTitle: string;
  description: string;
  songs: {
    title: string;
    artist: string;
  }[];
}

export interface NutrientLog {
  date: string;
  name: string;
  amount: number;
  unit: string;
}

export interface HealthMetricLog {
  date: string;
  sleepHours?: number;
  restingHeartRate?: number;
  activeMinutes?: number;
}

export interface HydrationLog {
  date: string;
  amount: number; // in ml
}

export interface NutritionAdvice {
  phaseOverview: string;
  recommendedFoods: {
    name: string;
    reason: string;
  }[];
  mealIdea: {
    title: string;
    description: string;
  };
  groceryTips: string[];
}

export interface UserProfile {
  name?: string;
  birthdate?: string;
}

export interface ForumPost {
  author: string;
  content: string;
}

export interface GeneratedCommunityCircle {
  topic: string;
  posts: ForumPost[];
}

export type AchievementId = 
  | 'FIRST_LOG'
  | 'STREAK_3_DAYS'
  | 'STREAK_7_DAYS'
  | 'HYDRATION_HERO'
  | 'SLEEP_SCHOLAR'
  | 'INSIGHTS_SEEKER'
  | 'MUSIC_LOVER'
  | 'COMMUNITY_CONNECTOR'
  | 'PROFILE_PRO';

export interface Achievement {
  id: AchievementId;
  name: string;
  description: string;
}

export interface CycleData {
  userProfile: UserProfile;
  cycles: Cycle[];
  symptomLogs: SymptomLog[];
  moodLogs: MoodLog[];
  periodLogs: PeriodDayLog[];
  nutrientLogs: NutrientLog[];
  sexualActivityLogs: SexualActivityLog[];
  healthMetricLogs: HealthMetricLog[];
  hydrationLogs: HydrationLog[];
  unlockedAchievements: AchievementId[];
}

export interface NotificationSettings {
  enabled: boolean;
  daysBefore: number;
}

export type WidgetId = 'CYCLE_STATUS' | 'WELLNESS_TIP' | 'PROFILE' | 'DAILY_CHECK_IN' | 'AI_INSIGHTS' | 'MUSIC' | 'COMMUNITY' | 'HEALTH_METRICS' | 'PERIOD_LOGGING' | 'NUTRITION_LOG' | 'NUTRITION_GUIDE' | 'QUICK_LOG' | 'CALENDAR';

export interface DashboardWidget {
  id: WidgetId;
  name: string;
  isVisible: boolean;
}

export type Theme = 'system' | 'light' | 'dark';
export type AccentColor = 'fuchsia' | 'sky';

export interface ThemePalette {
  isDark: boolean;
  accent: AccentColor;
  bg: string;
  text: string;
  textSecondary: string;
  textHeading: string;
  panelBg: string;
  panelBorder: string;
  inputBg: string;
  inputBorder: string;
  focusRing: string;
  accentText: string;
  accentBg: string;
  accentBgHover: string;
  accentShadow: string;
  moodBg: string;
  subtleBg: string;
  subtleText: string;
  buttonText: string;
  buttonSecondaryBg: string;
  buttonSecondaryBgHover: string;
  toastGradient: string;
}

export interface Settings {
  theme: Theme;
  isDiscreetMode: boolean; // Keep for accent color logic
  notificationSettings: NotificationSettings;
  dashboardLayout: DashboardWidget[];
}

export type CycleAction =
  | { type: 'LOG_PERIOD_START'; payload: { date: string } }
  | { type: 'LOG_PERIOD_END'; payload: { date: string } }
  | { type: 'LOG_SYMPTOM'; payload: { date: string; symptom: string } }
  | { type: 'LOG_MOOD'; payload: { date: string; mood: Mood } }
  | { type: 'LOG_FLOW'; payload: { date: string; flow: FlowLevel } }
  | { type: 'LOG_NUTRIENT'; payload: NutrientLog }
  | { type: 'LOG_SEXUAL_ACTIVITY'; payload: { date: string; activity: SexualActivityType } }
  | { type: 'LOG_HEALTH_METRIC'; payload: { date: string; metrics: Partial<Omit<HealthMetricLog, 'date'>> } }
  | { type: 'LOG_WATER'; payload: { date: string; amount: number } }
  | { type: 'UPDATE_USER_PROFILE'; payload: Partial<UserProfile> }
  | { type: 'UNLOCK_ACHIEVEMENT'; payload: AchievementId }
  | { type: 'RESET_DATA' };