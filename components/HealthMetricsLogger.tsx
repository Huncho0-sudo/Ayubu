import React, { useState } from 'react';
import { HealthMetricLog, ThemePalette } from '../types';
import { BedIcon, HeartIcon, ZapIcon } from './icons';

interface HealthMetricsLoggerProps {
  onLogMetrics: (metrics: Partial<Omit<HealthMetricLog, 'date'>>) => void;
  todayMetrics: HealthMetricLog | undefined;
  themePalette: ThemePalette;
}

type MetricKey = 'sleepHours' | 'restingHeartRate' | 'activeMinutes';

export const HealthMetricsLogger: React.FC<HealthMetricsLoggerProps> = ({ onLogMetrics, todayMetrics, themePalette }) => {
  const [metrics, setMetrics] = useState({
    sleepHours: todayMetrics?.sleepHours?.toString() || '',
    restingHeartRate: todayMetrics?.restingHeartRate?.toString() || '',
    activeMinutes: todayMetrics?.activeMinutes?.toString() || '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setMetrics(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const metricsToLog: Partial<Omit<HealthMetricLog, 'date'>> = {};
    
    const sleep = parseFloat(metrics.sleepHours);
    if (!isNaN(sleep)) metricsToLog.sleepHours = sleep;
    
    const hr = parseInt(metrics.restingHeartRate, 10);
    if (!isNaN(hr)) metricsToLog.restingHeartRate = hr;

    const activity = parseInt(metrics.activeMinutes, 10);
    if (!isNaN(activity)) metricsToLog.activeMinutes = activity;

    if (Object.keys(metricsToLog).length > 0) {
      onLogMetrics(metricsToLog);
    }
  };

  const MetricInput = ({ name, placeholder, icon, unit }: { name: MetricKey, placeholder: string, icon: React.ReactNode, unit: string }) => (
    <div className="relative">
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
        {icon}
      </div>
      <input
        type="number"
        name={name}
        value={metrics[name]}
        onChange={handleInputChange}
        placeholder={placeholder}
        className={`w-full ${themePalette.inputBg} border ${themePalette.inputBorder} rounded-md py-2 pl-10 pr-12 ${themePalette.text} ${themePalette.focusRing}`}
        step="any"
      />
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
        <span className={`${themePalette.textSecondary} text-sm`}>{unit}</span>
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-3 mt-4">
        <MetricInput name="sleepHours" placeholder="e.g., 7.5" icon={<BedIcon className={`h-5 w-5 ${themePalette.textSecondary}`}/>} unit="hrs" />
        <MetricInput name="restingHeartRate" placeholder="e.g., 65" icon={<HeartIcon className={`h-5 w-5 ${themePalette.textSecondary}`}/>} unit="bpm" />
        <MetricInput name="activeMinutes" placeholder="e.g., 30" icon={<ZapIcon className={`h-5 w-5 ${themePalette.textSecondary}`}/>} unit="min" />

      <button type="submit" className={`w-full px-4 py-2 font-semibold rounded-md transition-colors ${themePalette.accentBg} ${themePalette.accentBgHover} ${themePalette.buttonText}`}>
        Log Health Metrics
      </button>
    </form>
  );
};