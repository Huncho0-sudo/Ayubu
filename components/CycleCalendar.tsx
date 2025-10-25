import React, { useState } from 'react';
import { CycleData, FlowLevel, ThemePalette } from '../types';
import { ChevronLeftIcon, ChevronRightIcon, DropletIcon, HeartIcon } from './icons';

interface CycleCalendarProps {
  data: CycleData;
  themePalette: ThemePalette;
}

const WEEK_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CycleCalendar: React.FC<CycleCalendarProps> = ({ data, themePalette }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const changeMonth = (amount: number) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + amount);
      return newDate;
    });
  };

  const renderHeader = () => (
    <div className="flex justify-between items-center mb-4">
      <button onClick={() => changeMonth(-1)} className={`p-2 rounded-full ${themePalette.isDark ? 'hover:bg-stone-700' : 'hover:bg-stone-200'} transition-colors`}>
        <ChevronLeftIcon className="w-5 h-5" />
      </button>
      <h3 className={`text-lg font-medium ${themePalette.isDark ? 'text-stone-300' : 'text-stone-700'}`}>
        {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
      </h3>
      <button onClick={() => changeMonth(1)} className={`p-2 rounded-full ${themePalette.isDark ? 'hover:bg-stone-700' : 'hover:bg-stone-200'} transition-colors`}>
        <ChevronRightIcon className="w-5 h-5" />
      </button>
    </div>
  );

  const renderDays = () => {
    const month = currentDate.getMonth();
    const year = currentDate.getFullYear();
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];

    // Blank cells for days before the 1st of the month
    for (let i = 0; i < firstDayOfMonth; i++) {
      cells.push(<div key={`blank-${i}`} className="w-full h-16"></div>);
    }

    // Cells for each day of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dateString = date.toISOString().split('T')[0];
      const today = new Date();
      const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;

      const periodLog = data.periodLogs.find(p => p.date === dateString);
      const moodLog = data.moodLogs.find(m => m.date === dateString);
      const symptomLog = data.symptomLogs.find(s => s.date === dateString && s.symptoms.length > 0);
      const sexualActivityLog = data.sexualActivityLogs.find(a => a.date === dateString);
      const healthMetricLog = data.healthMetricLogs.find(h => h.date === dateString);
      
      const isPeriodDay = !!periodLog && periodLog.flow !== FlowLevel.None;
      
      const periodBgClass = themePalette.isDark ? `bg-${themePalette.accent}-900/30` : `bg-${themePalette.accent}-100/70`;
      const todayClass = `${themePalette.accentBg} text-white font-bold`;
      const dayCellBgClass = themePalette.isDark ? 'bg-stone-800/40' : 'bg-stone-200/50';
      
      let tooltipParts: string[] = [];
      if (symptomLog) tooltipParts.push(`Symptoms: ${symptomLog.symptoms.join(', ')}`);
      if (healthMetricLog) {
          if (healthMetricLog.sleepHours !== undefined) tooltipParts.push(`Sleep: ${healthMetricLog.sleepHours}h`);
          if (healthMetricLog.restingHeartRate !== undefined) tooltipParts.push(`HR: ${healthMetricLog.restingHeartRate}bpm`);
          if (healthMetricLog.activeMinutes !== undefined) tooltipParts.push(`Activity: ${healthMetricLog.activeMinutes}min`);
      }
      const tooltip = tooltipParts.join(' | ');

      cells.push(
        <div 
            key={day} 
            className={`w-full h-16 pt-1.5 flex flex-col items-center rounded-lg transition-colors relative ${isPeriodDay ? periodBgClass : dayCellBgClass}`}
            title={tooltip || undefined}
        >
          <span className={`flex items-center justify-center text-sm w-6 h-6 rounded-full ${isToday ? todayClass : themePalette.text}`}>
            {day}
          </span>
          <div className="flex-grow flex items-center justify-center text-xl">
            {moodLog && <span>{moodLog.mood}</span>}
          </div>
           {symptomLog && <div className="absolute top-1.5 left-1.5 w-1.5 h-1.5 bg-purple-400 rounded-full"></div>}
           {isPeriodDay && <DropletIcon className="absolute bottom-1.5 right-1.5 w-3 h-3 text-red-400/70" />}
           {sexualActivityLog && <HeartIcon className="absolute top-1.5 right-1.5 w-4 h-4 text-pink-400/80" />}
           {healthMetricLog && (
                <div className="absolute bottom-1.5 left-1.5 flex items-center gap-0.5">
                    {healthMetricLog.sleepHours !== undefined && <div className="w-1.5 h-1.5 bg-sky-400 rounded-full" title={`Sleep: ${healthMetricLog.sleepHours}h`}/>}
                    {healthMetricLog.restingHeartRate !== undefined && <div className="w-1.5 h-1.5 bg-rose-400 rounded-full" title={`Resting HR: ${healthMetricLog.restingHeartRate}bpm`}/>}
                    {healthMetricLog.activeMinutes !== undefined && <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full" title={`Active: ${healthMetricLog.activeMinutes}min`}/>}
                </div>
            )}
        </div>
      );
    }

    return cells;
  };


  return (
    <div>
      {renderHeader()}
      <div className={`grid grid-cols-7 gap-1.5 text-center text-xs ${themePalette.textSecondary} mb-2`}>
        {WEEK_DAYS.map(day => <div key={day}>{day}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {renderDays()}
      </div>
    </div>
  );
};