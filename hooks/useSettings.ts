import { useState, useEffect, useCallback, useMemo } from 'react';
import { Settings, DashboardWidget, WidgetId, Theme } from '../types';
import { produce } from 'immer';

const DEFAULT_WIDGETS: DashboardWidget[] = [
    { id: 'CYCLE_STATUS', name: 'Cycle Status', isVisible: true },
    { id: 'WELLNESS_TIP', name: 'Wellness Insight', isVisible: true },
    { id: 'PROFILE', name: 'My Profile', isVisible: true },
    { id: 'DAILY_CHECK_IN', name: 'Daily Check-In', isVisible: true },
    { id: 'AI_INSIGHTS', name: 'AI Cycle Insights', isVisible: true },
    { id: 'MUSIC', name: 'Cycle Soundtrack', isVisible: true },
    { id: 'COMMUNITY', name: 'Community Circles', isVisible: true },
    { id: 'HEALTH_METRICS', name: 'Health Metrics', isVisible: true },
    { id: 'PERIOD_LOGGING', name: 'Period Logging', isVisible: true },
    { id: 'NUTRITION_LOG', name: 'Nutrition Log', isVisible: true },
    { id: 'NUTRITION_GUIDE', name: 'Nutrition Guide', isVisible: true },
    { id: 'QUICK_LOG', name: 'Quick Log', isVisible: true },
    { id: 'CALENDAR', name: 'Cycle History', isVisible: true },
];

const getInitialSettings = (): Settings => {
  const defaults: Partial<Settings> = {
    theme: 'system',
    isDiscreetMode: false,
    notificationSettings: {
      enabled: true,
      daysBefore: 2,
    },
  };

  try {
    const savedData = localStorage.getItem('evaSettings');
    if (savedData) {
      const parsed = JSON.parse(savedData);
      
      let dashboardLayout = parsed.dashboardLayout;
      // Migration logic for users who don't have the layout setting yet
      if (!dashboardLayout || !Array.isArray(dashboardLayout)) {
          dashboardLayout = DEFAULT_WIDGETS;
      } else {
          // Add any new widgets for existing users
          const existingIds = new Set(dashboardLayout.map((w: DashboardWidget) => w.id));
          const newWidgets = DEFAULT_WIDGETS.filter(w => !existingIds.has(w.id));
          if (newWidgets.length > 0) {
              dashboardLayout = [...dashboardLayout, ...newWidgets];
          }
      }

      return {
        theme: parsed.theme ?? defaults.theme,
        isDiscreetMode: parsed.isDiscreetMode ?? defaults.isDiscreetMode,
        notificationSettings: {
          ...defaults.notificationSettings,
          ...parsed.notificationSettings,
        },
        dashboardLayout,
      };
    }
  } catch (error) {
    console.error('Could not parse settings from localStorage', error);
  }
  return {
    ...defaults,
    dashboardLayout: DEFAULT_WIDGETS,
  } as Settings;
};

export const useSettings = () => {
  const [settings, setSettings] = useState<Settings>(getInitialSettings);

  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  );

  useEffect(() => {
    localStorage.setItem('evaSettings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
        setSystemTheme(e.matches ? 'dark' : 'light');
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const resolvedTheme = useMemo(() => (
    settings.theme === 'system' ? systemTheme : settings.theme
  ), [settings.theme, systemTheme]);


  const setTheme = useCallback((theme: Theme) => {
    setSettings(s => ({ ...s, theme }));
  }, []);

  const toggleDiscreetMode = useCallback(() => {
    setSettings(s => ({ ...s, isDiscreetMode: !s.isDiscreetMode }));
  }, []);

  const updateNotificationSettings = useCallback((newNotificationSettings: Partial<Settings['notificationSettings']>) => {
    setSettings(s => ({
      ...s,
      notificationSettings: {
        ...s.notificationSettings,
        ...newNotificationSettings,
      },
    }));
  }, []);

  const toggleWidgetVisibility = useCallback((widgetId: WidgetId) => {
    setSettings(produce(draft => {
        const widget = draft.dashboardLayout.find(w => w.id === widgetId);
        if (widget) {
            widget.isVisible = !widget.isVisible;
        }
    }));
  }, []);

  const reorderWidget = useCallback((widgetId: WidgetId, direction: 'up' | 'down') => {
      setSettings(produce(draft => {
          const index = draft.dashboardLayout.findIndex(w => w.id === widgetId);
          if (index === -1) return;

          const newIndex = direction === 'up' ? index - 1 : index + 1;
          if (newIndex < 0 || newIndex >= draft.dashboardLayout.length) return;

          const [movedWidget] = draft.dashboardLayout.splice(index, 1);
          draft.dashboardLayout.splice(newIndex, 0, movedWidget);
      }));
  }, []);

  return { settings, setTheme, resolvedTheme, toggleDiscreetMode, updateNotificationSettings, toggleWidgetVisibility, reorderWidget };
};