import { useReducer, useEffect, useCallback } from 'react';
import { CycleData, CycleAction, Cycle, FlowLevel, NutrientLog, SexualActivityLog, SexualActivityType, AchievementId } from '../types';
import { produce } from 'immer';

const getInitialState = (): CycleData => {
  const defaults: CycleData = {
    userProfile: { name: '', birthdate: '' },
    cycles: [],
    symptomLogs: [],
    moodLogs: [],
    periodLogs: [],
    nutrientLogs: [],
    sexualActivityLogs: [],
    healthMetricLogs: [],
    hydrationLogs: [],
    unlockedAchievements: [],
  };

  try {
    const savedData = localStorage.getItem('evaCycleData');
    if (savedData) {
      const parsedData = JSON.parse(savedData);
      // Ensure new fields have defaults
      return { 
        ...defaults, 
        ...parsedData,
        unlockedAchievements: parsedData.unlockedAchievements || [],
       };
    }
  } catch (error) {
    console.error('Could not parse cycle data from localStorage', error);
  }

  return {
    ...defaults,
    cycles: [{ startDate: new Date(new Date().setDate(new Date().getDate() - 20)).toISOString().split('T')[0] }],
  };
};

const cycleReducer = produce((draft: CycleData, action: CycleAction) => {
  switch (action.type) {
    case 'LOG_PERIOD_START': {
      const existingCycle = draft.cycles.find(c => !c.endDate);
      if (!existingCycle) {
        draft.cycles.push({ startDate: action.payload.date });
        draft.cycles.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

        const periodLogExists = draft.periodLogs.find(p => p.date === action.payload.date);
        if (!periodLogExists) {
            draft.periodLogs.push({ date: action.payload.date, flow: FlowLevel.Medium });
        }
      }
      break;
    }
    case 'LOG_PERIOD_END': {
      const currentCycle = draft.cycles.find(c => !c.endDate);
      if (currentCycle && new Date(action.payload.date) >= new Date(currentCycle.startDate)) {
        currentCycle.endDate = action.payload.date;
      }
      break;
    }
    case 'LOG_SYMPTOM': {
      const { date, symptom } = action.payload;
      let log = draft.symptomLogs.find(l => l.date === date);
      if (log) {
        if (!log.symptoms.includes(symptom)) {
          log.symptoms.push(symptom);
        }
      } else {
        draft.symptomLogs.push({ date, symptoms: [symptom] });
      }
      break;
    }
    case 'LOG_MOOD': {
        const { date, mood } = action.payload;
        let log = draft.moodLogs.find(l => l.date === date);
        if (log) {
            log.mood = mood;
        } else {
            draft.moodLogs.push({ date, mood });
        }
        break;
    }
    case 'LOG_FLOW': {
        const { date, flow } = action.payload;
        let log = draft.periodLogs.find(l => l.date === date);
        if(log){
            log.flow = flow;
        } else {
            draft.periodLogs.push({date, flow});
        }
        break;
    }
    case 'LOG_NUTRIENT': {
        const existingLogIndex = draft.nutrientLogs.findIndex(
            log => log.date === action.payload.date && log.name === action.payload.name && log.unit === action.payload.unit
        );

        if (existingLogIndex > -1) {
            draft.nutrientLogs[existingLogIndex].amount += action.payload.amount;
        } else {
            draft.nutrientLogs.push(action.payload);
            draft.nutrientLogs.sort((a,b) => a.name.localeCompare(b.name));
        }
        break;
    }
    case 'LOG_SEXUAL_ACTIVITY': {
        const { date, activity } = action.payload;
        let log = draft.sexualActivityLogs.find(l => l.date === date);
        if (log) {
            log.activity = activity;
        } else {
            draft.sexualActivityLogs.push({ date, activity });
        }
        break;
    }
    case 'LOG_HEALTH_METRIC': {
        const { date, metrics } = action.payload;
        let log = draft.healthMetricLogs.find(l => l.date === date);
        if (log) {
            Object.assign(log, metrics);
        } else {
            draft.healthMetricLogs.push({ date, ...metrics });
            draft.healthMetricLogs.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        }
        break;
    }
    case 'LOG_WATER': {
        const { date, amount } = action.payload;
        let log = draft.hydrationLogs.find(l => l.date === date);
        if (log) {
            log.amount += amount;
        } else {
            draft.hydrationLogs.push({ date, amount });
        }
        break;
    }
    case 'UPDATE_USER_PROFILE': {
        draft.userProfile = { ...draft.userProfile, ...action.payload };
        break;
    }
    case 'UNLOCK_ACHIEVEMENT': {
        const achievementId = action.payload;
        if (!draft.unlockedAchievements.includes(achievementId)) {
            draft.unlockedAchievements.push(achievementId);
        }
        break;
    }
    case 'RESET_DATA': {
        const defaultState: CycleData = {
            userProfile: { name: '', birthdate: '' },
            cycles: [{ startDate: new Date(new Date().setDate(new Date().getDate() - 20)).toISOString().split('T')[0] }],
            symptomLogs: [],
            moodLogs: [],
            periodLogs: [],
            nutrientLogs: [],
            sexualActivityLogs: [],
            healthMetricLogs: [],
            hydrationLogs: [],
            unlockedAchievements: [],
        };
        return defaultState;
    }
  }
});

export const useCycleData = () => {
  const [state, dispatch] = useReducer(cycleReducer, getInitialState());

  useEffect(() => {
    localStorage.setItem('evaCycleData', JSON.stringify(state));
  }, [state]);

  const getAverageCycleLength = useCallback((): number => {
    if (state.cycles.length < 2) {
      return 28; // Default cycle length
    }

    const sortedCycles = [...state.cycles].sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
    
    let cycleLengths: number[] = [];
    for (let i = 0; i < sortedCycles.length - 1; i++) {
        const diff = new Date(sortedCycles[i + 1].startDate).getTime() - new Date(sortedCycles[i].startDate).getTime();
        const length = Math.round(diff / (1000 * 60 * 60 * 24));
        if (length > 15 && length < 60) { 
            cycleLengths.push(length);
        }
    }

    if (cycleLengths.length < 3) {
      const simpleAvg = cycleLengths.reduce((a, b) => a + b, 0) / (cycleLengths.length || 1);
      return simpleAvg > 0 ? Math.round(simpleAvg) : 28;
    }

    cycleLengths.sort((a, b) => a - b);
    const q1 = cycleLengths[Math.floor(cycleLengths.length / 4)];
    const q3 = cycleLengths[Math.floor(cycleLengths.length * 3 / 4)];
    const iqr = q3 - q1;

    const lowerBound = q1 - 1.5 * iqr;
    const upperBound = q3 + 1.5 * iqr;

    const filteredLengths = cycleLengths.filter(length => length >= lowerBound && length <= upperBound);
    
    if (filteredLengths.length === 0) {
        const simpleAvg = cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length;
        return Math.round(simpleAvg);
    }
    
    const robustAvg = filteredLengths.reduce((a, b) => a + b, 0) / filteredLengths.length;
    return Math.round(robustAvg);
  }, [state.cycles]);

  const getCurrentCycle = useCallback((): Cycle | undefined => {
      return [...state.cycles].sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())[0];
  }, [state.cycles]);

  const getDayOfCycle = useCallback((): number => {
    const currentCycle = getCurrentCycle();
    if (!currentCycle) return 1;
    const diff = new Date().getTime() - new Date(currentCycle.startDate).getTime();
    return Math.max(1, Math.floor(diff / (1000 * 60 * 60 * 24)) + 1);
  }, [getCurrentCycle]);
  
  const getCyclePhase = useCallback((day: number): string => {
      const avgCycleLength = getAverageCycleLength();
      const predictedOvulationDay = Math.round(avgCycleLength - 14);
      const menstrualPhaseEnd = 5; 

      if (day <= menstrualPhaseEnd) return "Menstrual Phase";
      if (day >= predictedOvulationDay - 1 && day <= predictedOvulationDay + 1) return "Ovulation Phase";
      if (day < predictedOvulationDay) return "Follicular Phase";
      return "Luteal Phase";
  }, [getAverageCycleLength]);

  const predictNextPeriod = useCallback((): Date => {
      const avgLength = getAverageCycleLength();
      const lastCycle = getCurrentCycle();
      
      if (!lastCycle) {
        const nextDate = new Date();
        nextDate.setDate(nextDate.getDate() + 28);
        return nextDate;
      }

      const nextDate = new Date(lastCycle.startDate);
      nextDate.setDate(nextDate.getDate() + avgLength);
      return nextDate;
  }, [getAverageCycleLength, getCurrentCycle]);
  
  const predictOvulation = useCallback((): Date => {
    const nextPeriodDate = predictNextPeriod();
    const ovulationDate = new Date(nextPeriodDate);
    ovulationDate.setDate(ovulationDate.getDate() - 14);
    return ovulationDate;
  }, [predictNextPeriod]);

  const predictFertileWindow = useCallback((): { startDate: Date; endDate: Date } => {
    const ovulationDate = predictOvulation();
    const startDate = new Date(ovulationDate);
    startDate.setDate(startDate.getDate() - 5);
    const endDate = ovulationDate;
    return { startDate, endDate };
  }, [predictOvulation]);

  const getSymptomFrequency = useCallback((): [string, number][] => {
    const frequencyMap: Record<string, number> = {};
    state.symptomLogs.forEach(log => {
      log.symptoms.forEach(symptom => {
        const normalizedSymptom = symptom.charAt(0).toUpperCase() + symptom.slice(1).toLowerCase();
        frequencyMap[normalizedSymptom] = (frequencyMap[normalizedSymptom] || 0) + 1;
      });
    });
    return Object.entries(frequencyMap).sort((a, b) => b[1] - a[1]);
  }, [state.symptomLogs]);

  const isPeriodOngoing = useCallback((): boolean => {
    const currentCycle = getCurrentCycle();
    return !!currentCycle && !currentCycle.endDate;
  }, [getCurrentCycle]);

  return { 
      state, 
      dispatch, 
      getDayOfCycle, 
      getCyclePhase, 
      predictNextPeriod, 
      getSymptomFrequency, 
      isPeriodOngoing,
      predictOvulation,
      predictFertileWindow
  };
};