import React from 'react';
import { Settings, CycleAction, CycleData, WidgetId, Theme, ThemePalette } from '../types';
import { BellIcon, CloseIcon, DownloadIcon, TrashIcon, LayoutIcon, EyeIcon, EyeOffIcon, ArrowUpIcon, ArrowDownIcon } from './icons';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  setTheme: (theme: Theme) => void;
  toggleDiscreetMode: () => void;
  updateNotificationSettings: (newSettings: Partial<Settings['notificationSettings']>) => void;
  dispatch: React.Dispatch<CycleAction>;
  cycleData: CycleData;
  toggleWidgetVisibility: (widgetId: WidgetId) => void;
  reorderWidget: (widgetId: WidgetId, direction: 'up' | 'down') => void;
  themePalette: ThemePalette;
}

const ToggleSwitch: React.FC<{ checked: boolean; onChange: () => void; themePalette: ThemePalette; }> = ({ checked, onChange, themePalette }) => {
    return (
        <button onClick={onChange} role="switch" aria-checked={checked} className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-${themePalette.accent}-500 focus:ring-offset-2 ${themePalette.isDark ? 'focus:ring-offset-stone-900' : 'focus:ring-offset-stone-100'} ${checked ? `bg-${themePalette.accent}-600` : `${themePalette.isDark ? 'bg-stone-600' : 'bg-stone-300'}`}`}>
            <span aria-hidden="true" className={`inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${checked ? 'translate-x-5' : 'translate-x-0'}`}/>
        </button>
    );
};

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, settings, setTheme, toggleDiscreetMode, updateNotificationSettings, dispatch, cycleData, toggleWidgetVisibility, reorderWidget, themePalette }) => {
  if (!isOpen) return null;

  const handleExport = () => {
    try {
        const dataStr = JSON.stringify(cycleData, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'eva-wellness-data.json';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    } catch (error) {
        console.error("Failed to export data", error);
        alert("Sorry, there was an error exporting your data.");
    }
  };

  const handleDelete = () => {
      if (window.confirm('Are you sure you want to delete all your data? This action cannot be undone.')) {
          dispatch({ type: 'RESET_DATA' });
          onClose();
      }
  };

  return (
    <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-xl z-[100] flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div className={`${themePalette.panelBg} relative w-full max-w-md border ${themePalette.panelBorder} rounded-2xl shadow-2xl ${themePalette.accentShadow} p-6 sm:p-8 animate-slide-up max-h-[90vh] flex flex-col`} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className={`absolute top-4 right-4 ${themePalette.textSecondary} hover:${themePalette.text} transition-colors z-10`}>
          <CloseIcon className="w-6 h-6" />
        </button>

        <h2 className={`text-2xl font-light ${themePalette.textHeading} mb-6`}>Settings</h2>
        
        <div className="space-y-8 overflow-y-auto pr-2 -mr-2">
            {/* Theme Section */}
            <div>
              <h3 className={`text-lg font-medium ${themePalette.text}`}>Theme</h3>
              <p className={`text-sm ${themePalette.textSecondary} mt-1`}>Choose the app's appearance.</p>
              <div className="flex gap-2 mt-4 rounded-lg p-1" >
                {(['system', 'light', 'dark'] as Theme[]).map(t => (
                  <button 
                    key={t}
                    onClick={() => setTheme(t)}
                    className={`flex-1 p-2 rounded-md capitalize text-sm font-medium transition-colors ${settings.theme === t ? `${themePalette.accentBg} text-white` : `${themePalette.subtleBg} ${themePalette.text} hover:bg-opacity-80`}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Stealth Mode Section */}
            <div>
                <div className="flex justify-between items-center">
                    <div>
                        <h3 className={`text-lg font-medium ${themePalette.text}`}>Stealth Mode</h3>
                        <p className={`text-sm ${themePalette.textSecondary} mt-1`}>Change the app's accent color for privacy.</p>
                    </div>
                    <ToggleSwitch checked={settings.isDiscreetMode} onChange={toggleDiscreetMode} themePalette={themePalette}/>
                </div>
            </div>

            {/* Customize Dashboard Section */}
            <div>
                <h3 className={`text-lg font-medium ${themePalette.text} flex items-center gap-2`}><LayoutIcon className="w-5 h-5" /> Customize Dashboard</h3>
                <p className={`text-sm ${themePalette.textSecondary} mt-1`}>Reorder and hide sections on your main screen.</p>
                <div className="mt-4 space-y-2">
                    {settings.dashboardLayout.map((widget, index) => (
                        <div key={widget.id} className={`flex items-center justify-between p-2 ${themePalette.subtleBg} rounded-lg`}>
                            <span className={`font-medium ${widget.isVisible ? themePalette.text : `${themePalette.textSecondary} line-through`}`}>{widget.name}</span>
                            <div className="flex items-center gap-2">
                                <button onClick={() => toggleWidgetVisibility(widget.id)} className={`p-1 ${themePalette.textSecondary} hover:${themePalette.text}`}>
                                    {widget.isVisible ? <EyeIcon className="w-5 h-5"/> : <EyeOffIcon className="w-5 h-5"/>}
                                </button>
                                <div className="flex flex-col">
                                    <button onClick={() => reorderWidget(widget.id, 'up')} disabled={index === 0} className={`p-0.5 ${themePalette.textSecondary} hover:${themePalette.text} disabled:opacity-30 disabled:cursor-not-allowed`}>
                                        <ArrowUpIcon className="w-4 h-4"/>
                                    </button>
                                    <button onClick={() => reorderWidget(widget.id, 'down')} disabled={index === settings.dashboardLayout.length - 1} className={`p-0.5 ${themePalette.textSecondary} hover:${themePalette.text} disabled:opacity-30 disabled:cursor-not-allowed`}>
                                        <ArrowDownIcon className="w-4 h-4"/>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Smart Notifications Section */}
            <div>
                <div className="flex justify-between items-center">
                    <div>
                        <h3 className={`text-lg font-medium ${themePalette.text} flex items-center gap-2`}><BellIcon className="w-5 h-5" /> Smart Notifications</h3>
                        <p className={`text-sm ${themePalette.textSecondary} mt-1`}>Get a gentle reminder before your period starts.</p>
                    </div>
                    <ToggleSwitch 
                        checked={settings.notificationSettings.enabled} 
                        onChange={() => updateNotificationSettings({ enabled: !settings.notificationSettings.enabled })}
                        themePalette={themePalette} 
                    />
                </div>
                {settings.notificationSettings.enabled && (
                    <div className="mt-4 pl-7 space-y-4">
                        <div>
                            <label htmlFor="daysBefore" className={`block text-sm font-medium ${themePalette.text} mb-2`}>Notify me</label>
                            <div className="flex items-center gap-3">
                                <input
                                    id="daysBefore"
                                    type="range"
                                    min="1"
                                    max="7"
                                    value={settings.notificationSettings.daysBefore}
                                    onChange={e => updateNotificationSettings({ daysBefore: parseInt(e.target.value, 10)})}
                                    className={`w-full h-2 ${themePalette.isDark ? 'bg-stone-700' : 'bg-stone-300'} rounded-lg appearance-none cursor-pointer accent-${themePalette.accent}-500`}
                                />
                                <span className={`flex-shrink-0 w-16 text-center font-medium py-1 px-2 ${themePalette.subtleBg} rounded-md ${themePalette.textHeading}`}>
                                    {settings.notificationSettings.daysBefore} day{settings.notificationSettings.daysBefore !== 1 ? 's' : ''}
                                </span>
                            </div>
                        </div>
                        {settings.isDiscreetMode && (
                             <p className={`text-xs ${themePalette.textSecondary} italic`}>Stealth Mode is on. Notifications will use neutral language.</p>
                        )}
                    </div>
                )}
            </div>
            
            {/* Data & Privacy Section */}
            <div>
                <h3 className={`text-lg font-medium ${themePalette.text}`}>Data & Privacy</h3>
                <p className={`text-sm ${themePalette.textSecondary} mt-1`}>Manage your personal information.</p>
                <div className="mt-4 space-y-3">
                    <button onClick={handleExport} className={`w-full flex items-center justify-center gap-2 font-semibold py-2 px-4 rounded-lg transition-colors ${themePalette.buttonSecondaryBg} ${themePalette.buttonSecondaryBgHover} ${themePalette.isDark ? 'text-white' : 'text-stone-800'}`}>
                        <DownloadIcon className="w-5 h-5" />
                        Export My Data
                    </button>
                    <button onClick={handleDelete} className="w-full flex items-center justify-center gap-2 text-white font-semibold py-2 px-4 rounded-lg transition-colors bg-rose-800 hover:bg-rose-700">
                        <TrashIcon className="w-5 h-5" />
                        Delete All Data
                    </button>
                </div>
            </div>
        </div>
      </div>
       <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slide-up {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
        .animate-slide-up { animation: slide-up 0.4s ease-out forwards; }
      `}</style>
    </div>
  );
};