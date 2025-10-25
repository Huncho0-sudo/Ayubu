import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { GoogleGenAI, LiveServerMessage, LiveSession, Modality, Blob } from "@google/genai";
import { useCycleData } from './hooks/useCycleData';
import { useSettings } from './hooks/useSettings';
import { getWellnessTip, connectToEva, getSymptomInsights, getMusicSuggestion, getCheckInResponse } from './services/geminiService';
import { Mood, FlowLevel, CycleAction, MusicSuggestion as MusicSuggestionType, SexualActivityType, HealthMetricLog, Achievement, AchievementId, WidgetId, ThemePalette } from './types';
import { MicIcon, StopIcon, DropletIcon, ZapIcon, LeafIcon, CalendarIcon, SparklesIcon, MusicIcon, FlagIcon, BeakerIcon, HeartIcon, SettingsIcon, ActivityIcon, GlassWaterIcon, UserIcon, AppleIcon, CheckCircleIcon, UsersIcon, TrophyIcon } from './components/icons';
import { CycleCalendar } from './components/CycleCalendar';
import { CareMode } from './components/CareMode';
import { MusicSuggestion } from './components/MusicSuggestion';
import { NutrientLogger } from './components/NutrientLogger';
import { HealthMetricsLogger } from './components/HealthMetricsLogger';
import { HealthMetricsChart } from './components/HealthMetricsChart';
import { SettingsModal } from './components/SettingsModal';
import { UserProfile } from './components/UserProfile';
import { NutritionGuide } from './components/NutritionGuide';
import { CommunityCircles } from './components/CommunityCircles';
import { AchievementToast } from './components/AchievementToast';
import { AchievementsModal } from './components/AchievementsModal';
import { ALL_ACHIEVEMENTS, checkForNewAchievements } from './utils/achievements';
import { encode, decode, decodeAudioData } from './utils/audio';

// Helper to get today's date string
const getTodayDateString = () => new Date().toISOString().split('T')[0];

const App: React.FC = () => {
  const { state, dispatch, getDayOfCycle, getCyclePhase, predictNextPeriod, getSymptomFrequency, isPeriodOngoing } = useCycleData();
  const { settings, setTheme, resolvedTheme, toggleDiscreetMode, updateNotificationSettings, toggleWidgetVisibility, reorderWidget } = useSettings();
  
  const [wellnessTip, setWellnessTip] = useState<string>('');
  const [isLoadingTip, setIsLoadingTip] = useState<boolean>(true);
  const [insights, setInsights] = useState<string>('');
  const [isLoadingInsights, setIsLoadingInsights] = useState<boolean>(false);
  const [insightsError, setInsightsError] = useState<string | null>(null);
  const [musicSuggestion, setMusicSuggestion] = useState<MusicSuggestionType | null>(null);
  const [isLoadingMusic, setIsLoadingMusic] = useState<boolean>(false);
  const [musicError, setMusicError] = useState<string | null>(null);
  const [checkInResponse, setCheckInResponse] = useState<string | null>(null);
  const [isLoadingCheckIn, setIsLoadingCheckIn] = useState<boolean>(false);

  const [isEvaListening, setIsEvaListening] = useState(false);
  const [isEvaSpeaking, setIsEvaSpeaking] = useState(false);
  const [userTranscription, setUserTranscription] = useState('');
  const [evaTranscription, setEvaTranscription] = useState('');
  
  const [isCareModeActive, setIsCareModeActive] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isAchievementsModalOpen, setIsAchievementsModalOpen] = useState(false);
  const [newlyUnlockedAchievement, setNewlyUnlockedAchievement] = useState<Achievement | null>(null);

  const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const audioSources = useRef<Set<AudioBufferSourceNode>>(new Set());

  const dayOfCycle = getDayOfCycle();
  const cyclePhase = getCyclePhase(dayOfCycle);
  const nextPeriod = predictNextPeriod();
  const symptomFrequency = getSymptomFrequency();
  const periodIsOngoing = isPeriodOngoing();

  const today = getTodayDateString();
  const todayMoodLog = state.moodLogs.find(m => m.date === today);

  const themePalette: ThemePalette = useMemo(() => {
    const isDark = resolvedTheme === 'dark';
    const accent = settings.isDiscreetMode ? 'sky' : 'fuchsia';

    return {
      isDark,
      accent,
      bg: isDark ? 'bg-stone-950' : 'bg-stone-100',
      text: isDark ? 'text-stone-200' : 'text-stone-800',
      textSecondary: isDark ? 'text-stone-400' : 'text-stone-500',
      textHeading: isDark ? `text-${accent}-300` : `text-${accent}-600`,
      panelBg: isDark ? 'bg-stone-900/50' : 'bg-white/50',
      panelBorder: isDark ? 'border-stone-800' : 'border-stone-200',
      inputBg: isDark ? 'bg-stone-700' : 'bg-stone-200',
      inputBorder: isDark ? 'border-stone-600' : 'border-stone-300',
      focusRing: `focus:ring-${accent}-500 focus:border-${accent}-500`,
      accentText: isDark ? `text-${accent}-300` : `text-${accent}-600`,
      accentBg: `bg-${accent}-600`,
      accentBgHover: `hover:bg-${accent}-500`,
      accentShadow: isDark ? `shadow-${accent}-900/10` : `shadow-${accent}-300/10`,
      moodBg: isDark ? `bg-${accent}-500/30` : `bg-${accent}-200/50`,
      subtleBg: isDark ? 'bg-stone-800/60' : 'bg-stone-200/60',
      subtleText: isDark ? 'text-stone-500' : 'text-stone-400',
      buttonText: isDark ? 'text-white' : 'text-white',
      buttonSecondaryBg: isDark ? 'bg-stone-700' : 'bg-stone-300',
      buttonSecondaryBgHover: isDark ? 'hover:bg-stone-600' : 'hover:bg-stone-400',
      toastGradient: `bg-gradient-to-br from-${accent}-500 to-purple-600`
    };
  }, [resolvedTheme, settings.isDiscreetMode]);

  useEffect(() => {
    const fetchTip = async () => {
      setIsLoadingTip(true);
      const tip = await getWellnessTip(dayOfCycle, cyclePhase, state);
      setWellnessTip(tip);
      setIsLoadingTip(false);
    };
    fetchTip();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayOfCycle, state.cycles.length]);

  const dispatchAndCheckAchievements = useCallback((action: CycleAction, extraData?: { [key: string]: any }) => {
      dispatch(action);
      
      const tempState = { ...state };
      // Manually apply the action to a temporary state to check for achievements immediately
      // This is a simplified approach. A more robust solution might use the reducer itself.
      if (action.type === 'UPDATE_USER_PROFILE') {
          tempState.userProfile = { ...tempState.userProfile, ...action.payload };
      }
      // Add other relevant action types if needed for achievement checks

      const newAchievements = checkForNewAchievements({ ...state, ...tempState }, extraData);
      
      if (newAchievements.length > 0) {
          newAchievements.forEach(id => {
              dispatch({ type: 'UNLOCK_ACHIEVEMENT', payload: id });
          });
          const latestAchievement = ALL_ACHIEVEMENTS.find(a => a.id === newAchievements[0]);
          if (latestAchievement) {
              setNewlyUnlockedAchievement(latestAchievement);
          }
      }
  }, [dispatch, state]);

  useEffect(() => {
    const fetchCheckInResponse = async () => {
      if (todayMoodLog) {
        setIsLoadingCheckIn(true);
        try {
            const response = await getCheckInResponse(todayMoodLog.mood, cyclePhase, state.userProfile.name);
            setCheckInResponse(response);
        } catch (error) {
            console.error(error);
        }
        setIsLoadingCheckIn(false);
      }
    };
    
    fetchCheckInResponse();
    
    if (!todayMoodLog) {
        setCheckInResponse(null);
    }
  }, [todayMoodLog?.mood, cyclePhase, state.userProfile.name]);
  
  const handleLogAction = (action: CycleAction) => {
    dispatchAndCheckAchievements(action);

    if (action.type === 'LOG_MOOD' && (action.payload.mood === Mood.Sad || action.payload.mood === Mood.Anxious)) {
      setIsCareModeActive(true);
    }
    if (action.type === 'LOG_SYMPTOM' && (action.payload.symptom.toLowerCase().includes('cramp') || action.payload.symptom.toLowerCase().includes('pain'))) {
      setIsCareModeActive(true);
    }
  };
  
  const processFunctionCall = (functionCalls: any[]) => {
    for (const fc of functionCalls) {
        if (fc.name === 'logCycleData') {
            const { symptom, mood, periodStart, periodEnd, flow } = fc.args;
            const date = getTodayDateString();
            if (symptom) handleLogAction({ type: 'LOG_SYMPTOM', payload: { date, symptom } });
            if (mood) {
                const moodEnumKey = Object.keys(Mood).find(key => key.toLowerCase() === mood.toLowerCase()) as keyof typeof Mood;
                if (moodEnumKey) handleLogAction({ type: 'LOG_MOOD', payload: { date, mood: Mood[moodEnumKey] } });
            }
            if (periodStart) handleLogAction({ type: 'LOG_PERIOD_START', payload: { date } });
            if (periodEnd) handleLogAction({ type: 'LOG_PERIOD_END', payload: { date } });
            if (flow) {
                const flowEnumKey = Object.keys(FlowLevel).find(key => key.toLowerCase() === flow.toLowerCase()) as keyof typeof FlowLevel;
                if(flowEnumKey) handleLogAction({ type: 'LOG_FLOW', payload: { date, flow: FlowLevel[flowEnumKey] }});
            }
        }
    }
  };
  
  const handleFetchInsights = async (extraData?: { [key:string]: any }) => {
    if (!symptomFrequency.length) return;
    setIsLoadingInsights(true);
    setInsightsError(null);
    dispatchAndCheckAchievements({} as CycleAction, extraData);
    try {
        const insightsText = await getSymptomInsights(
            Object.fromEntries(symptomFrequency), 
            cyclePhase,
            state.moodLogs.slice(-3),
            state.symptomLogs.slice(-3)
        );
        setInsights(insightsText);
    } catch(error) {
        if ((error as Error).message === 'OFFLINE') {
            setInsightsError("This feature requires an internet connection.");
        } else {
            setInsightsError("Could not fetch insights. Please try again.");
        }
    }
    setIsLoadingInsights(false);
  }

  const handleGenerateMusic = async (extraData?: { [key:string]: any }) => {
    setIsLoadingMusic(true);
    setMusicSuggestion(null);
    setMusicError(null);
    dispatchAndCheckAchievements({} as CycleAction, extraData);
    try {
        const latestMoodLog = state.moodLogs.length > 0 ? state.moodLogs.reduce((a, b) => new Date(a.date) > new Date(b.date) ? a : b) : undefined;
        const suggestion = await getMusicSuggestion(cyclePhase, latestMoodLog?.mood);
        setMusicSuggestion(suggestion);
    } catch (error) {
        if ((error as Error).message === 'OFFLINE') {
            setMusicError("This feature requires an internet connection.");
        } else {
            setMusicError("Could not generate a playlist. Please try again.");
        }
    }
    setIsLoadingMusic(false);
  };


  const startEvaSession = async () => {
    if (isEvaListening) return;
    setIsEvaListening(true);
    setUserTranscription('');
    setEvaTranscription('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      }
      if (!outputAudioContextRef.current) {
        outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      
      const source = audioContextRef.current.createMediaStreamSource(stream);
      const processor = audioContextRef.current.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;
      
      processor.onaudioprocess = (audioProcessingEvent) => {
        const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
        const pcmBlob: Blob = {
          data: encode(new Uint8Array(new Int16Array(inputData.map(x => x * 32768)).buffer)),
          mimeType: 'audio/pcm;rate=16000',
        };
        sessionPromiseRef.current?.then((session) => {
          session.sendRealtimeInput({ media: pcmBlob });
        });
      };
      
      source.connect(processor);
      processor.connect(audioContextRef.current.destination);

      sessionPromiseRef.current = connectToEva({
        onOpen: () => console.log('EVA session opened.'),
        onClose: () => console.log('EVA session closed.'),
        onError: (e) => console.error('EVA Error:', e),
        onMessage: async (message: LiveServerMessage) => {
          if (message.serverContent?.outputTranscription) {
            setEvaTranscription(prev => prev + message.serverContent!.outputTranscription!.text);
          }
          if (message.serverContent?.inputTranscription) {
            setUserTranscription(prev => prev + message.serverContent!.inputTranscription!.text);
          }
          if (message.serverContent?.turnComplete) {
            setUserTranscription('');
            setEvaTranscription('');
          }
          if(message.toolCall) {
              processFunctionCall(message.toolCall.functionCalls);
          }
          const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData.data;
          if (audioData) {
              setIsEvaSpeaking(true);
              const outputAudioContext = outputAudioContextRef.current!;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContext.currentTime);

              const audioBuffer = await decodeAudioData(decode(audioData), outputAudioContext, 24000, 1);
              const sourceNode = outputAudioContext.createBufferSource();
              sourceNode.buffer = audioBuffer;
              sourceNode.connect(outputAudioContext.destination);

              sourceNode.addEventListener('ended', () => {
                  audioSources.current.delete(sourceNode);
                  if (audioSources.current.size === 0) {
                      setIsEvaSpeaking(false);
                  }
              });

              sourceNode.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              audioSources.current.add(sourceNode);
          }
        },
      });
      
    } catch (err) {
      console.error('Error starting EVA session:', err);
      setIsEvaListening(false);
    }
  };

  const stopEvaSession = useCallback(() => {
    if (!isEvaListening) return;

    sessionPromiseRef.current?.then((session) => session.close());
    sessionPromiseRef.current = null;
    
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    
    processorRef.current?.disconnect();
    processorRef.current = null;
    
    audioSources.current.forEach(source => source.stop());
    audioSources.current.clear();
    nextStartTimeRef.current = 0;

    setIsEvaListening(false);
    setIsEvaSpeaking(false);
  }, [isEvaListening]);
  
  const todaysNutrients = state.nutrientLogs.filter(log => log.date === getTodayDateString());
  const todaysSexualActivity = state.sexualActivityLogs.find(log => log.date === getTodayDateString());
  const todaysHealthMetrics = state.healthMetricLogs.find(log => log.date === getTodayDateString());
  const todaysHydrationLog = state.hydrationLogs.find(log => log.date === getTodayDateString());
  const todaysWaterIntake = todaysHydrationLog?.amount || 0;
  const WATER_INCREMENT = 250; // 250ml per tap
  
  const widgetMap: Record<WidgetId, React.ReactNode> = {
    CYCLE_STATUS: (
      <section className={`${themePalette.panelBg} p-6 rounded-3xl backdrop-blur-sm border ${themePalette.panelBorder} shadow-2xl ${themePalette.accentShadow}`}>
        <div className="flex justify-between items-start">
            <div>
                <p className={themePalette.textSecondary}>Day {dayOfCycle}</p>
                <p className={`text-2xl font-medium ${themePalette.textHeading}`}>{cyclePhase}</p>
            </div>
             <div className="text-right">
                <p className={themePalette.textSecondary}>Next Period</p>
                <p className={`text-2xl font-medium ${themePalette.textHeading}`}>{nextPeriod.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
            </div>
        </div>
      </section>
    ),
    WELLNESS_TIP: (
        <section className={`${themePalette.panelBg} p-6 rounded-3xl backdrop-blur-sm border ${themePalette.panelBorder} shadow-2xl ${themePalette.accentShadow}`}>
            <h2 className={`text-lg font-light ${themePalette.textHeading} mb-3 flex items-center gap-2`}>
                <LeafIcon className="w-5 h-5" />
                Today's Wellness Insight
            </h2>
            {isLoadingTip ? (
              <div className="animate-pulse space-y-2">
                <div className={`h-4 ${themePalette.isDark ? 'bg-stone-700' : 'bg-stone-300'} rounded w-3/4`}></div>
                <div className={`h-4 ${themePalette.isDark ? 'bg-stone-700' : 'bg-stone-300'} rounded w-1/2`}></div>
              </div>
            ) : (
              <p className={`${themePalette.text} leading-relaxed`}>{wellnessTip}</p>
            )}
        </section>
    ),
    PROFILE: (
        <section className={`${themePalette.panelBg} p-6 rounded-3xl backdrop-blur-sm border ${themePalette.panelBorder} shadow-2xl ${themePalette.accentShadow}`}>
            <h2 className={`text-lg font-light ${themePalette.textHeading} mb-4 flex items-center gap-2`}>
                <UserIcon className="w-5 h-5" />
                My Profile
            </h2>
            <UserProfile
                profile={state.userProfile}
                dispatch={dispatchAndCheckAchievements}
                themePalette={themePalette}
                onOpenAchievements={() => setIsAchievementsModalOpen(true)}
            />
        </section>
    ),
    DAILY_CHECK_IN: (
        <section className={`${themePalette.panelBg} p-6 rounded-3xl backdrop-blur-sm border ${themePalette.panelBorder} shadow-2xl ${themePalette.accentShadow}`}>
            <h2 className={`text-lg font-light ${themePalette.textHeading} mb-4 flex items-center gap-2`}>
                <CheckCircleIcon className="w-5 h-5" />
                Daily Wellness Check-In
            </h2>
            <div className="text-center">
                <p className={`${themePalette.textSecondary} mb-4`}>
                    {todayMoodLog ? `Today you're feeling:` : `How are you feeling today, ${state.userProfile.name || 'friend'}?`}
                </p>
                <div className={`${themePalette.isDark ? 'bg-stone-800/50' : 'bg-stone-200/50'} flex justify-around p-2 rounded-xl mb-4`}>
                    {Object.values(Mood).map(mood => (
                        <button key={mood}
                            onClick={() => handleLogAction({ type: 'LOG_MOOD', payload: { date: getTodayDateString(), mood } })}
                            disabled={!!todayMoodLog}
                            className={`text-3xl p-2 rounded-lg transition-all transform hover:scale-125 focus:outline-none focus:ring-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none ${todayMoodLog?.mood === mood ? `${themePalette.moodBg} ring-2 ring-${themePalette.accent}-400` : `focus:ring-stone-500`}`}
                        >{mood}</button>
                    ))}
                </div>
                {todayMoodLog && (
                    <div className="mt-4 animate-fade-in-slow">
                        {isLoadingCheckIn ? (
                            <div className="animate-pulse space-y-2">
                                <div className={`${themePalette.isDark ? 'bg-stone-700' : 'bg-stone-300'} h-4 rounded w-3/4 mx-auto`}></div>
                                <div className={`${themePalette.isDark ? 'bg-stone-700' : 'bg-stone-300'} h-4 rounded w-1/2 mx-auto`}></div>
                            </div>
                        ) : (
                            <div className={`p-4 rounded-xl border ${themePalette.isDark ? `bg-${themePalette.accent}-900/20 border-${themePalette.accent}-800/30` : `bg-${themePalette.accent}-100/50 border-${themePalette.accent}-200`}`}>
                                <p className={`${themePalette.text} leading-relaxed`}>{checkInResponse}</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </section>
    ),
    AI_INSIGHTS: (
        <section className={`${themePalette.panelBg} p-6 rounded-3xl backdrop-blur-sm border ${themePalette.panelBorder} shadow-2xl ${themePalette.accentShadow}`}>
            <h2 className={`text-lg font-light ${themePalette.textHeading} mb-4 flex items-center gap-2`}>
              <SparklesIcon className="w-5 h-5" />
              AI Cycle Insights
            </h2>
            {symptomFrequency.length > 0 ? (
              <div className="space-y-4">
                <div>
                  <h3 className={`${themePalette.textSecondary} mb-2 text-sm`}>Your most frequent symptoms:</h3>
                  <div className="flex flex-wrap gap-2">
                    {symptomFrequency.slice(0, 3).map(([symptom, count]) => (
                      <div key={symptom} className={`${themePalette.subtleBg} py-1 px-3 rounded-full text-sm`}>
                        {symptom} <span className={`${themePalette.subtleText} text-xs`}>({count})</span>
                      </div>
                    ))}
                  </div>
                </div>
                {insightsError && <p className="text-rose-400 text-center">{insightsError}</p>}
                {insights && !insightsError ? (
                  <div className={`p-4 rounded-xl border ${themePalette.isDark ? `bg-${themePalette.accent}-900/20 border-${themePalette.accent}-800/30` : `bg-${themePalette.accent}-100/50 border-${themePalette.accent}-200`}`}>
                     <p className={`${themePalette.text} leading-relaxed`}>{insights}</p>
                  </div>
                ) : (
                  <button onClick={() => handleFetchInsights({ generatedInsight: true })} disabled={isLoadingInsights} className={`w-full ${themePalette.buttonText} font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${themePalette.accentBg} ${themePalette.accentBgHover}`}>
                    {isLoadingInsights ? 'Analyzing...' : 'Generate AI Insight'}
                  </button>
                )}
              </div>
            ) : (
              <p className={`${themePalette.textSecondary} text-center py-4`}>Log your symptoms with EVA to uncover patterns here!</p>
            )}
        </section>
    ),
    MUSIC: (
        <section className={`${themePalette.panelBg} p-6 rounded-3xl backdrop-blur-sm border ${themePalette.panelBorder} shadow-2xl ${themePalette.accentShadow}`}>
            <h2 className={`text-lg font-light ${themePalette.textHeading} mb-4 flex items-center gap-2`}>
                <MusicIcon className="w-5 h-5" />
                Cycle Soundtrack
            </h2>
            <MusicSuggestion
                onGenerate={(extra) => handleGenerateMusic(extra)}
                suggestion={musicSuggestion}
                isLoading={isLoadingMusic}
                error={musicError}
                themePalette={themePalette}
            />
        </section>
    ),
    COMMUNITY: (
        <section className={`${themePalette.panelBg} p-6 rounded-3xl backdrop-blur-sm border ${themePalette.panelBorder} shadow-2xl ${themePalette.accentShadow}`}>
            <h2 className={`text-lg font-light ${themePalette.textHeading} mb-4 flex items-center gap-2`}>
                <UsersIcon className="w-5 h-5" />
                Community Circles
            </h2>
            <CommunityCircles
                cyclePhase={cyclePhase}
                themePalette={themePalette}
                onVisit={(extra) => dispatchAndCheckAchievements({} as CycleAction, extra)}
            />
        </section>
    ),
    HEALTH_METRICS: (
        <section className={`${themePalette.panelBg} p-6 rounded-3xl backdrop-blur-sm border ${themePalette.panelBorder} shadow-2xl ${themePalette.accentShadow}`}>
            <h2 className={`text-lg font-light ${themePalette.textHeading} mb-4 flex items-center gap-2`}>
                <ActivityIcon className="w-5 h-5" />
                Daily Health Metrics
            </h2>
             <HealthMetricsChart logs={state.healthMetricLogs} themePalette={themePalette} />
             <HealthMetricsLogger 
                onLogMetrics={(metrics) => 
                    handleLogAction({ 
                        type: 'LOG_HEALTH_METRIC', 
                        payload: { date: getTodayDateString(), metrics } 
                    })
                }
                todayMetrics={todaysHealthMetrics}
                themePalette={themePalette}
            />
        </section>
    ),
    PERIOD_LOGGING: (
        <section className={`${themePalette.panelBg} p-6 rounded-3xl backdrop-blur-sm border ${themePalette.panelBorder} shadow-2xl ${themePalette.accentShadow}`}>
            <h2 className={`text-lg font-light ${themePalette.textHeading} mb-4 flex items-center gap-2`}>
                <FlagIcon className="w-5 h-5" />
                Period Logging
            </h2>
            <div className="grid grid-cols-2 gap-4">
                <button
                    onClick={() => handleLogAction({ type: 'LOG_PERIOD_START', payload: { date: getTodayDateString() } })}
                    disabled={periodIsOngoing}
                    className={`${themePalette.buttonText} font-semibold py-3 px-4 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${themePalette.accentBg} ${themePalette.accentBgHover}`}
                >
                    Start Period
                </button>
                <button
                    onClick={() => handleLogAction({ type: 'LOG_PERIOD_END', payload: { date: getTodayDateString() } })}
                    disabled={!periodIsOngoing}
                    className={`${themePalette.buttonText} font-semibold py-3 px-4 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${themePalette.buttonSecondaryBg} ${themePalette.buttonSecondaryBgHover}`}
                >
                    End Period
                </button>
            </div>
            <p className={`text-center ${themePalette.textSecondary} text-sm mt-4`}>
                {periodIsOngoing
                    ? "Your period is currently logged as active."
                    : "Log the start of your period for accurate predictions."
                }
            </p>
        </section>
    ),
    NUTRITION_LOG: (
        <section className={`${themePalette.panelBg} p-6 rounded-3xl backdrop-blur-sm border ${themePalette.panelBorder} shadow-2xl ${themePalette.accentShadow}`}>
            <h2 className={`text-lg font-light ${themePalette.textHeading} mb-4 flex items-center gap-2`}>
                <BeakerIcon className="w-5 h-5" />
                Daily Nutrition Log
            </h2>
            {todaysNutrients.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-4">
                    {todaysNutrients.map(log => (
                        <div key={log.name} className={`${themePalette.subtleBg} p-3 rounded-lg`}>
                            <p className={`text-sm ${themePalette.textSecondary}`}>{log.name}</p>
                            <p className={`text-lg font-medium ${themePalette.textHeading}`}>{log.amount}{log.unit}</p>
                        </div>
                    ))}
                </div>
            ) : (
                <p className={`${themePalette.textSecondary} text-center py-2`}>No nutrients logged for today.</p>
            )}
            <NutrientLogger 
                onLogNutrient={({ name, amount, unit }) => 
                    handleLogAction({ 
                        type: 'LOG_NUTRIENT', 
                        payload: { date: getTodayDateString(), name, amount, unit } 
                    })
                }
                themePalette={themePalette}
            />
        </section>
    ),
    NUTRITION_GUIDE: (
        <section className={`${themePalette.panelBg} p-6 rounded-3xl backdrop-blur-sm border ${themePalette.panelBorder} shadow-2xl ${themePalette.accentShadow}`}>
              <h2 className={`text-lg font-light ${themePalette.textHeading} mb-4 flex items-center gap-2`}>
                  <AppleIcon className="w-5 h-5" />
                  Cycle Nutrition Guide
              </h2>
              <NutritionGuide
                  cyclePhase={cyclePhase}
                  recentSymptoms={state.symptomLogs.slice(-3)}
                  themePalette={themePalette}
              />
        </section>
    ),
    QUICK_LOG: (
        <section className={`${themePalette.panelBg} p-6 rounded-3xl backdrop-blur-sm border ${themePalette.panelBorder} shadow-2xl ${themePalette.accentShadow}`}>
            <h2 className={`text-lg font-light ${themePalette.textHeading} mb-4`}>Quick Log</h2>
            <div className="flex flex-col gap-4">
              <div>
                  <h3 className={`${themePalette.textSecondary} mb-2`}>Flow</h3>
                  <div className={`${themePalette.isDark ? 'bg-stone-800/50' : 'bg-stone-200/50'} flex justify-around p-2 rounded-xl`}>
                      {(Object.keys(FlowLevel) as Array<keyof typeof FlowLevel>).filter(key => key !== 'None').map(key => (
                          <button key={key}
                           onClick={() => handleLogAction({ type: 'LOG_FLOW', payload: { date: getTodayDateString(), flow: FlowLevel[key] }})}
                           className={`p-2 rounded-lg transition-transform transform hover:scale-110 flex flex-col items-center gap-1 text-xs ${state.periodLogs.find(p => p.date === getTodayDateString() && p.flow === FlowLevel[key]) ? themePalette.textHeading : themePalette.textSecondary}`}
                           >
                            <DropletIcon className={`w-6 h-6 ${FlowLevel[key] === FlowLevel.Light ? 'opacity-50' : ''} ${FlowLevel[key] === FlowLevel.Heavy ? 'fill-current text-red-400' : ''}`}/>
                            {key}
                          </button>
                      ))}
                  </div>
              </div>
              <div>
                <h3 className={`${themePalette.textSecondary} mb-2 flex justify-between items-center`}>
                  <span>Hydration</span>
                  <span className={`text-sm font-medium ${themePalette.textHeading}`}>{todaysWaterIntake} / 2000 ml</span>
                </h3>
                <div className={`${themePalette.isDark ? 'bg-stone-800/50' : 'bg-stone-200/50'} p-2 rounded-xl`}>
                  <button
                    onClick={() => handleLogAction({ type: 'LOG_WATER', payload: { date: getTodayDateString(), amount: WATER_INCREMENT } })}
                    className={`w-full p-2 rounded-lg transition-colors text-sm flex items-center justify-center gap-2 ${themePalette.text} ${themePalette.isDark ? 'hover:bg-stone-700/50' : 'hover:bg-stone-300/50'}`}
                  >
                    <GlassWaterIcon className="w-5 h-5" />
                    Log {WATER_INCREMENT}ml Water
                  </button>
                </div>
              </div>
              <div>
                <h3 className={`${themePalette.textSecondary} mb-2`}>Libido & Activity</h3>
                <div className={`${themePalette.isDark ? 'bg-stone-800/50' : 'bg-stone-200/50'} grid grid-cols-3 gap-2 p-2 rounded-xl`}>
                  {Object.values(SexualActivityType).map(activity => (
                    <button
                      key={activity}
                      onClick={() => handleLogAction({ type: 'LOG_SEXUAL_ACTIVITY', payload: { date: getTodayDateString(), activity } })}
                      className={`p-2 rounded-lg transition-colors text-xs flex flex-col items-center gap-1.5 ${todaysSexualActivity?.activity === activity ? `${themePalette.moodBg} ${themePalette.textHeading}` : `${themePalette.textSecondary} ${themePalette.isDark ? 'hover:bg-stone-700/50' : 'hover:bg-stone-300/50'}`}`}
                    >
                      <HeartIcon className="w-5 h-5" />
                      {activity}
                    </button>
                  ))}
                </div>
              </div>
            </div>
        </section>
    ),
    CALENDAR: (
        <section className={`${themePalette.panelBg} p-6 rounded-3xl backdrop-blur-sm border ${themePalette.panelBorder} shadow-2xl ${themePalette.accentShadow}`}>
            <h2 className={`text-lg font-light ${themePalette.textHeading} mb-4 flex items-center gap-2`}>
                <CalendarIcon className="w-5 h-5" />
                Cycle History
            </h2>
            <CycleCalendar data={state} themePalette={themePalette} />
        </section>
    ),
  };

  return (
    <div className={`${themePalette.bg} ${themePalette.text} min-h-screen font-sans flex flex-col items-center p-4 sm:p-6 md:p-8 relative transition-colors duration-300`}>
       {newlyUnlockedAchievement && (
        <AchievementToast 
          achievement={newlyUnlockedAchievement}
          onClose={() => setNewlyUnlockedAchievement(null)}
          themePalette={themePalette}
        />
       )}
       <SettingsModal 
            isOpen={isSettingsModalOpen}
            onClose={() => setIsSettingsModalOpen(false)}
            settings={settings}
            setTheme={setTheme}
            toggleDiscreetMode={toggleDiscreetMode}
            updateNotificationSettings={updateNotificationSettings}
            dispatch={dispatch}
            cycleData={state}
            toggleWidgetVisibility={toggleWidgetVisibility}
            reorderWidget={reorderWidget}
            themePalette={themePalette}
       />
       <AchievementsModal
            isOpen={isAchievementsModalOpen}
            onClose={() => setIsAchievementsModalOpen(false)}
            unlockedAchievements={state.unlockedAchievements}
            themePalette={themePalette}
       />
      <div className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-8 relative">
          <h1 className={`text-4xl sm:text-5xl font-extralight tracking-wider ${themePalette.textHeading}`}>{settings.isDiscreetMode ? 'Wellness Journal' : 'EVA'}</h1>
          <p className={`${themePalette.textSecondary} mt-1`}>{settings.isDiscreetMode ? 'Track your well-being' : 'Your Personal Wellness Companion'}</p>
          <button onClick={() => setIsSettingsModalOpen(true)} className={`absolute top-0 right-0 p-2 ${themePalette.textSecondary} hover:text-white transition-colors`}>
              <SettingsIcon className="w-6 h-6" />
          </button>
        </header>

        <main className="space-y-8">
            {settings.dashboardLayout.map(widget => 
                widget.isVisible && <React.Fragment key={widget.id}>{widgetMap[widget.id]}</React.Fragment>
            )}
        </main>
      </div>

      <div className="fixed bottom-6 right-6 z-10">
        <button
          onClick={isEvaListening ? stopEvaSession : startEvaSession}
          className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 ease-in-out shadow-2xl shadow-${themePalette.accent}-800/40
            ${isEvaListening ? 'bg-rose-500 animate-pulse' : `${themePalette.accentBg} ${themePalette.accentBgHover}`}
            text-white transform hover:scale-110`}
        >
          {isEvaListening ? <StopIcon className="w-8 h-8" /> : <MicIcon className="w-8 h-8" />}
        </button>
      </div>
      
      {isEvaListening && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xl z-50 flex flex-col items-center justify-center p-4 text-center">
            <div className={`w-24 h-24 border-2 border-${themePalette.accent}-500 rounded-full flex items-center justify-center mb-8 relative`}>
                <div className={`w-full h-full rounded-full bg-${themePalette.accent}-500 transition-transform duration-300 ${isEvaSpeaking ? 'scale-100 animate-pulse' : 'scale-75'}`}></div>
                <MicIcon className="w-10 h-10 text-white absolute" />
            </div>
            <p className="text-2xl text-stone-300 h-16">{evaTranscription || (isEvaSpeaking ? '...' : "I'm listening...")}</p>
            <p className="text-lg text-stone-500 h-12 mt-2">{userTranscription}</p>
            <button onClick={stopEvaSession} className="mt-8 bg-stone-800 text-stone-300 py-2 px-6 rounded-full">
                End Conversation
            </button>
        </div>
      )}

      {isCareModeActive && <CareMode onClose={() => setIsCareModeActive(false)} themePalette={themePalette} />}
      <style>{`
        @keyframes fade-in-slow {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-slow { animation: fade-in-slow 0.5s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default App;