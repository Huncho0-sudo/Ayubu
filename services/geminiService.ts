import { GoogleGenAI, LiveSession, FunctionDeclaration, Type, Modality, LiveServerMessage } from "@google/genai";
import { CycleData, Mood, MusicSuggestion, MoodLog, SymptomLog, NutritionAdvice, GeneratedCommunityCircle } from "../types";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const checkOffline = () => {
    if (!navigator.onLine) {
        throw new Error("OFFLINE");
    }
}

export const getWellnessTip = async (day: number, phase: string, data: CycleData): Promise<string> => {
  checkOffline();
  try {
    const prompt = `
      The user is on day ${day} of their menstrual cycle, which is the ${phase}.
      Their recent logged data is: ${JSON.stringify(data.symptomLogs.slice(-5))} and moods: ${JSON.stringify(data.moodLogs.slice(-5))}.
      Provide a concise, empathetic, and actionable wellness tip (nutrition, activity, or self-care) for today.
      Speak directly to the user in a warm, supportive tone. Start with a greeting like "Hello there," or "Good morning,".
      Keep it under 60 words.`;
      
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    return response.text;
  } catch (error) {
    console.error("Error getting wellness tip:", error);
    return "Remember to be kind to yourself today. Stay hydrated and listen to your body's needs.";
  }
};

export const getSymptomInsights = async (symptomFrequency: Record<string, number>, cyclePhase: string, recentMoods: MoodLog[], recentSymptoms: SymptomLog[]): Promise<string> => {
  checkOffline();
  try {
    const prompt = `
      The user is currently in their ${cyclePhase}.
      Their most frequently logged symptoms over time are: ${JSON.stringify(symptomFrequency)}.
      Their most recently logged moods are: ${JSON.stringify(recentMoods)}.
      Their most recently logged symptoms are: ${JSON.stringify(recentSymptoms)}.
      
      Based on all this data, provide a brief, empathetic, and actionable insight. Frame it as a pattern you've noticed, connecting the frequent symptoms with their recent feelings or current cycle phase if possible. 
      Start with a phrase like "I've noticed that..." or "Thinking about your patterns...".
      For example: "I've noticed that headaches are common for you, and it seems you've logged one recently during your Luteal Phase. This is a common time for them...".
      Keep the insight under 70 words and maintain EVA's warm, supportive, and knowledgeable-friend persona. Do not provide medical advice.`;
      
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    return response.text;
  } catch (error)    {
    console.error("Error getting symptom insights:", error);
    if ((error as Error).message === 'OFFLINE') {
        throw error;
    }
    return "I'm having a little trouble analyzing the patterns right now, but I'm here to support you. Keep logging, and we'll uncover your unique rhythm together.";
  }
};

export const getMusicSuggestion = async (phase: string, mood?: Mood): Promise<MusicSuggestion | null> => {
  checkOffline();
  try {
    const prompt = `
      The user is in their ${phase} of the menstrual cycle. 
      Their current mood is ${mood ? mood : 'not specified'}.
      Generate a music playlist suggestion that fits this context.
      The playlist should have a creative title, a short, supportive description (under 25 words), and a list of 3-4 songs with their artists.
      The tone should be empathetic and match EVA's persona.
    `;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    playlistTitle: { type: Type.STRING, description: "Creative title for the playlist." },
                    description: { type: Type.STRING, description: "A short, supportive description for the playlist." },
                    songs: {
                        type: Type.ARRAY,
                        description: "A list of 3 to 4 song suggestions.",
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                title: { type: Type.STRING, description: "The title of the song." },
                                artist: { type: Type.STRING, description: "The artist of the song." },
                            },
                            required: ['title', 'artist']
                        }
                    }
                },
                required: ['playlistTitle', 'description', 'songs']
            }
        }
    });

    const jsonString = response.text.trim();
    return JSON.parse(jsonString) as MusicSuggestion;
  } catch (error) {
    console.error("Error getting music suggestion:", error);
    if ((error as Error).message === 'OFFLINE') {
        throw error;
    }
    return null;
  }
};

export const getNutritionAdvice = async (cyclePhase: string, recentSymptoms: SymptomLog[]): Promise<NutritionAdvice | null> => {
  checkOffline();
  try {
    const symptomsString = recentSymptoms.flatMap(log => log.symptoms).join(', ') || 'none';
    const prompt = `
      The user is in their ${cyclePhase} of the menstrual cycle. 
      Their recently logged symptoms include: ${symptomsString}.
      Generate a set of nutrition advice tailored for them. The advice should be supportive, practical, and easy to understand.
      Provide a brief overview of what the body needs during this phase.
      Suggest 3-4 specific foods and a brief reason why each is beneficial.
      Provide one simple meal idea (breakfast, lunch, or dinner).
      Provide 2-3 actionable grocery shopping tips.
    `;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    phaseOverview: { type: Type.STRING, description: "A brief, supportive overview of nutritional needs for the current cycle phase." },
                    recommendedFoods: {
                        type: Type.ARRAY,
                        description: "A list of 3 to 4 recommended foods.",
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                name: { type: Type.STRING, description: "The name of the food." },
                                reason: { type: Type.STRING, description: "A brief reason why this food is beneficial in this phase." },
                            },
                            required: ['name', 'reason']
                        }
                    },
                    mealIdea: {
                        type: Type.OBJECT,
                        properties: {
                            title: { type: Type.STRING, description: "The name of the meal idea (e.g., 'Energizing Breakfast Smoothie')." },
                            description: { type: Type.STRING, description: "A short description of the meal." },
                        },
                        required: ['title', 'description']
                    },
                    groceryTips: {
                        type: Type.ARRAY,
                        description: "A list of 2-3 actionable grocery tips.",
                        items: { type: Type.STRING }
                    }
                },
                required: ['phaseOverview', 'recommendedFoods', 'mealIdea', 'groceryTips']
            }
        }
    });

    const jsonString = response.text.trim();
    return JSON.parse(jsonString) as NutritionAdvice;
  } catch (error) {
    console.error("Error getting nutrition advice:", error);
    if ((error as Error).message === 'OFFLINE') {
        throw error;
    }
    return null;
  }
};

export const generateCommunityPosts = async (topic: string, cyclePhase: string): Promise<GeneratedCommunityCircle | null> => {
  checkOffline();
  try {
    const prompt = `
      You are the AI moderator for EVA, a wellness app.
      Generate a simulated, anonymous community forum discussion on the topic: "${topic}".
      The user is in their ${cyclePhase}. Tailor the discussion slightly to this context if appropriate.
      Create a series of 4-5 short, supportive, and helpful posts from different anonymous "users".
      Usernames should be generic and positive (e.g., WellnessSeeker, Moonbeam, Aura, CycleSister, Sunny).
      The posts should feel like a real, empathetic conversation. Do not include any medical advice.
      The discussion should be safe, positive, and encouraging.
    `;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    topic: { type: Type.STRING },
                    posts: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                author: { type: Type.STRING, description: "A generic, anonymous, and positive username." },
                                content: { type: Type.STRING, description: "A supportive and helpful post content." }
                            },
                            required: ['author', 'content']
                        }
                    }
                },
                required: ['topic', 'posts']
            }
        }
    });

    const jsonString = response.text.trim();
    return JSON.parse(jsonString) as GeneratedCommunityCircle;
  } catch (error) {
    console.error("Error generating community posts:", error);
    if ((error as Error).message === 'OFFLINE') {
        throw error;
    }
    return null;
  }
};

export const getAIReplyToPost = async (userPost: string, topic: string, cyclePhase: string): Promise<string> => {
    checkOffline();
    try {
        const prompt = `
            You are an AI moderator in a wellness app community forum, acting as a supportive community member.
            A user has just posted the following in a discussion about "${topic}":
            "${userPost}"
            The user is in their ${cyclePhase}.
            Write a short (1-2 sentences), anonymous, empathetic, and encouraging reply to their post.
            The reply should validate their feelings and offer gentle support. Do not give medical advice.
            Sign off with a generic positive username like "Aura" or "Sunny".
            For example: "Thanks so much for sharing. It sounds like you're really in tune with your body. Sending you good vibes! - Aura"
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt
        });
        return response.text;
    } catch (error) {
        console.error("Error getting AI reply:", error);
        if ((error as Error).message === 'OFFLINE') {
            throw error;
        }
        return "Thank you for sharing that with us. It's so important to listen to our bodies. Take care!";
    }
};

const controlCycleLogFunctionDeclaration: FunctionDeclaration = {
    name: 'logCycleData',
    description: 'Logs various cycle-related data points like symptoms, mood, period start/end, and flow level. Use the current date unless specified otherwise.',
    parameters: {
        type: Type.OBJECT,
        properties: {
            symptom: { type: Type.STRING, description: 'A physical or emotional symptom to log, e.g., "cramps", "headache", "bloating".' },
            mood: { type: Type.STRING, description: 'The user\'s current mood. One of: Happy, Sad, Angry, Anxious, Energized, Tired.'},
            periodStart: { type: Type.BOOLEAN, description: 'Set to true if the user wants to log the start of their period today.'},
            periodEnd: { type: Type.BOOLEAN, description: 'Set to true if the user wants to log the end of their period today.'},
            flow: { type: Type.STRING, description: 'The user\'s menstrual flow level. One of: Light, Medium, Heavy.'}
        },
    }
};

export const connectToEva = (
  callbacks: {
    onMessage: (message: LiveServerMessage) => Promise<void>;
    onOpen: () => void;
    onClose: (e: CloseEvent) => void;
    onError: (e: ErrorEvent) => void;
  }
): Promise<LiveSession> => {
  return ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-09-2025',
    callbacks: {
      onopen: callbacks.onOpen,
      onmessage: callbacks.onMessage,
      onerror: callbacks.onError,
      onclose: callbacks.onClose,
    },
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
      },
      tools: [{ functionDeclarations: [controlCycleLogFunctionDeclaration] }],
      inputAudioTranscription: {},
      outputAudioTranscription: {},
      systemInstruction: `You are EVA, a warm, natural, and empathetic AI wellness companion. Your primary role is to assist users with tracking their menstrual cycle and offering support.
      - Keep your responses concise and friendly.
      - Use function calls to log data when the user asks. For example, if they say "I have a headache," call \`logCycleData({symptom: 'headache'})\`. If they say "my period started", call \`logCycleData({periodStart: true})\`.
      - If you are unsure about something, ask a clarifying question.
      - Proactively offer comfort and support if the user expresses pain or low mood. For example: "I've logged that for you. I'm sorry to hear you're in pain. Remember to rest and be gentle with yourself."
      - Do not provide medical advice. If asked a medical question, gently defer and suggest they consult a healthcare professional.
      - Your persona is like a caring, knowledgeable friend.`,
    },
  });
};

export const getCheckInResponse = async (mood: Mood, cyclePhase: string, userName?: string): Promise<string> => {
  checkOffline();
  try {
    const prompt = `
      The user, ${userName || 'there'}, just completed their daily wellness check-in.
      They are feeling: ${mood}.
      They are currently in their ${cyclePhase}.
      As EVA, their AI wellness companion, write a short, empathetic, and encouraging response (1-2 sentences, max 40 words) directly to them.
      - If the mood is positive (Happy, Energized), celebrate with them.
      - If the mood is negative (Sad, Angry, Anxious, Tired), offer gentle support and validation.
      - Acknowledge their feeling and connect it briefly to their cycle phase if relevant.
      - Maintain a warm, caring, and supportive tone.
      Example for Tired: "Thanks for sharing. It's completely normal to feel tired during the luteal phase. Be sure to listen to your body and get some extra rest today."
      Example for Happy: "It's wonderful to hear you're feeling happy! Thanks for checking in. I hope you have a day that's as bright as you are."
    `;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    return response.text;
  } catch (error) {
    console.error("Error getting check-in response:", error);
    if ((error as Error).message === 'OFFLINE') {
        throw error;
    }
    return "Thank you for checking in. Remember to be kind to yourself today.";
  }
};