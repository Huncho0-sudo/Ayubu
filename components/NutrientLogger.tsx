import React, { useState } from 'react';
import { ThemePalette } from '../types';

interface NutrientLoggerProps {
  onLogNutrient: (log: { name: string; amount: number; unit: string }) => void;
  themePalette: ThemePalette;
}

const NUTRIENT_OPTIONS = [
  { name: 'Calories', unit: 'kcal' },
  { name: 'Protein', unit: 'g' },
  { name: 'Carbs', unit: 'g' },
  { name: 'Fat', unit: 'g' },
  { name: 'Iron', unit: 'mg' },
  { name: 'Magnesium', unit: 'mg' },
  { name: 'Vitamin C', unit: 'mg' },
  { name: 'Vitamin D', unit: 'mcg' },
  { name: 'Calcium', unit: 'mg' },
];

export const NutrientLogger: React.FC<NutrientLoggerProps> = ({ onLogNutrient, themePalette }) => {
  const [selectedNutrientIndex, setSelectedNutrientIndex] = useState(0);
  const [amount, setAmount] = useState('');

  const handleNutrientChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedNutrientIndex(parseInt(e.target.value, 10));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!isNaN(parsedAmount) && parsedAmount > 0) {
      const nutrient = NUTRIENT_OPTIONS[selectedNutrientIndex];
      onLogNutrient({
        name: nutrient.name,
        amount: parsedAmount,
        unit: nutrient.unit,
      });
      setAmount('');
    }
  };

  const currentUnit = NUTRIENT_OPTIONS[selectedNutrientIndex].unit;
  const inputClasses = `w-full mt-1 p-2 ${themePalette.inputBg} border ${themePalette.inputBorder} rounded-md ${themePalette.text} ${themePalette.focusRing}`;

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-2 mt-4">
      <div className="flex-1">
        <label htmlFor="nutrient" className={`block text-xs font-medium ${themePalette.textSecondary}`}>Nutrient</label>
        <select
          id="nutrient"
          value={selectedNutrientIndex}
          onChange={handleNutrientChange}
          className={inputClasses}
        >
          {NUTRIENT_OPTIONS.map((opt, index) => (
            <option key={opt.name} value={index}>{opt.name}</option>
          ))}
        </select>
      </div>
      <div className="flex-1">
        <label htmlFor="amount" className={`block text-xs font-medium ${themePalette.textSecondary}`}>Amount</label>
        <div className="relative mt-1">
          <input
            type="number"
            id="amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={`${inputClasses} pr-12`}
            placeholder="e.g., 100"
            required
            step="any"
          />
          <span className={`absolute inset-y-0 right-0 flex items-center pr-3 ${themePalette.textSecondary}`}>{currentUnit}</span>
        </div>
      </div>
      <button type="submit" className={`px-4 py-2 font-semibold rounded-md transition-colors h-[42px] ${themePalette.accentBg} ${themePalette.accentBgHover} ${themePalette.buttonText}`}>
        Log
      </button>
    </form>
  );
};