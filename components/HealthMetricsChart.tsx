import React, { useState, useMemo } from 'react';
import { HealthMetricLog, ThemePalette } from '../types';
import { BedIcon, HeartIcon, ZapIcon } from './icons';

interface HealthMetricsChartProps {
  logs: HealthMetricLog[];
  themePalette: ThemePalette;
}

type MetricType = 'sleepHours' | 'restingHeartRate' | 'activeMinutes';

const METRIC_CONFIG = {
  sleepHours: { label: 'Sleep', icon: BedIcon, unit: 'h' },
  restingHeartRate: { label: 'Heart Rate', icon: HeartIcon, unit: 'bpm' },
  activeMinutes: { label: 'Activity', icon: ZapIcon, unit: 'min' },
};

export const HealthMetricsChart: React.FC<HealthMetricsChartProps> = ({ logs, themePalette }) => {
  const [activeMetric, setActiveMetric] = useState<MetricType>('sleepHours');

  const chartData = useMemo(() => {
    const data = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateString = date.toISOString().split('T')[0];
      const dayLog = logs.find(log => log.date === dateString);
      data.push({
        date: dateString,
        label: date.toLocaleDateString('en-US', { weekday: 'short' }),
        value: dayLog?.[activeMetric] ?? 0,
      });
    }
    return data;
  }, [logs, activeMetric]);

  const maxValue = useMemo(() => Math.max(1, ...chartData.map(d => d.value)), [chartData]);

  const Bar = ({ x, y, width, height, value }: { x: number, y: number, width: number, height: number, value: number }) => (
    <g className="group">
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        className={`fill-current text-${themePalette.accent}-500/60 group-hover:text-${themePalette.accent}-500/80 transition-all`}
        rx="4"
      >
        <animate attributeName="height" from="0" to={height} dur="0.5s" fill="freeze" />
        <animate attributeName="y" from={120} to={y} dur="0.5s" fill="freeze" />
      </rect>
      <text
        x={x + width / 2}
        y={y - 8}
        textAnchor="middle"
        className={`text-xs fill-current ${themePalette.text} font-medium opacity-0 group-hover:opacity-100 transition-opacity`}
      >
        {value.toFixed(1)}{METRIC_CONFIG[activeMetric].unit}
      </text>
    </g>
  );

  return (
    <div className="mt-6">
      <div className={`flex justify-center border-b ${themePalette.isDark ? 'border-stone-700' : 'border-stone-300'} mb-4`}>
        {(Object.keys(METRIC_CONFIG) as MetricType[]).map(metric => {
          const { label, icon: Icon } = METRIC_CONFIG[metric];
          const isActive = activeMetric === metric;
          return (
            <button
              key={metric}
              onClick={() => setActiveMetric(metric)}
              className={`flex-1 flex items-center justify-center gap-2 pb-2 text-sm font-medium transition-colors border-b-2 ${
                isActive
                  ? `text-${themePalette.accent}-500 border-${themePalette.accent}-500`
                  : `${themePalette.textSecondary} border-transparent hover:${themePalette.text}`
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          );
        })}
      </div>

      {chartData.every(d => d.value === 0) ? (
        <p className={`text-center ${themePalette.textSecondary} py-8`}>Log your health metrics to see your trends here.</p>
      ) : (
        <svg viewBox="0 0 300 150" className="w-full h-auto" aria-labelledby="title" role="img">
          <title id="title">Weekly Health Metrics Chart</title>
          {chartData.map((d, i) => {
            const barWidth = 30;
            const x = (i * (300 / 7)) + ( (300/7 - barWidth) / 2);
            const barHeight = d.value > 0 ? (d.value / maxValue) * 120 : 0;
            return (
              <g key={d.date}>
                <Bar x={x} y={120 - barHeight} width={barWidth} height={barHeight} value={d.value} />
                <text x={x + barWidth / 2} y={140} textAnchor="middle" className={`text-xs fill-current ${themePalette.textSecondary}`}>
                  {d.label}
                </text>
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
};