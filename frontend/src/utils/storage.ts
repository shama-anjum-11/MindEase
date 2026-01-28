import AsyncStorage from '@react-native-async-storage/async-storage';

// Storage keys
const KEYS = {
    MOOD_HISTORY: 'mood_history',
    TODAY_MOOD: 'today_mood',
    LAST_TASK: 'last_task',
    LAST_TASK_DATE: 'last_task_date',
    VOICE_USED_TODAY: 'voice_used_today',
    VOICE_LAST_USED: 'voice_last_used',
    LAST_UPDATED: 'last_updated',
};

// Helper to get today's date in YYYY-MM-DD format
const getTodayDate = (): string => {
    const today = new Date();
    return today.toISOString().split('T')[0];
};

// Generic save/get functions
export const saveData = async (key: string, value: any): Promise<void> => {
    try {
        const jsonValue = JSON.stringify(value);
        await AsyncStorage.setItem(key, jsonValue);
        await AsyncStorage.setItem(KEYS.LAST_UPDATED, new Date().toISOString());
    } catch (error) {
        console.error('Error saving data:', error);
    }
};

export const getData = async (key: string): Promise<any> => {
    try {
        const jsonValue = await AsyncStorage.getItem(key);
        return jsonValue != null ? JSON.parse(jsonValue) : null;
    } catch (error) {
        console.error('Error getting data:', error);
        return null;
    }
};

// Mood tracking functions
export const saveMood = async (emoji: string, date?: string): Promise<void> => {
    try {
        const moodDate = date || getTodayDate();

        // Get existing mood history
        const history = await getMoodHistory();
        history[moodDate] = emoji;

        // Save updated history
        await saveData(KEYS.MOOD_HISTORY, history);

        // If it's today's mood, also save it separately for quick access
        if (moodDate === getTodayDate()) {
            await saveData(KEYS.TODAY_MOOD, emoji);
        }
    } catch (error) {
        console.error('Error saving mood:', error);
    }
};

export const getMood = async (date?: string): Promise<string | null> => {
    try {
        const moodDate = date || getTodayDate();

        // If asking for today, try quick access first
        if (moodDate === getTodayDate()) {
            const todayMood = await getData(KEYS.TODAY_MOOD);
            if (todayMood) return todayMood;
        }

        // Otherwise get from history
        const history = await getMoodHistory();
        return history[moodDate] || null;
    } catch (error) {
        console.error('Error getting mood:', error);
        return null;
    }
};

export const getMoodHistory = async (): Promise<{ [date: string]: string }> => {
    try {
        const history = await getData(KEYS.MOOD_HISTORY);
        return history || {};
    } catch (error) {
        console.error('Error getting mood history:', error);
        return {};
    }
};

export const getTodayMood = async (): Promise<string | null> => {
    return await getMood(getTodayDate());
};

// Task tracking functions
export const saveLastTask = async (task: string): Promise<void> => {
    try {
        await saveData(KEYS.LAST_TASK, task);
        await saveData(KEYS.LAST_TASK_DATE, new Date().toISOString());
    } catch (error) {
        console.error('Error saving task:', error);
    }
};

export const getLastTask = async (): Promise<{ task: string; date: string } | null> => {
    try {
        const task = await getData(KEYS.LAST_TASK);
        const date = await getData(KEYS.LAST_TASK_DATE);

        if (task) {
            return { task, date: date || '' };
        }
        return null;
    } catch (error) {
        console.error('Error getting task:', error);
        return null;
    }
};

// Voice assistant tracking functions
export const setVoiceUsedToday = async (): Promise<void> => {
    try {
        const today = getTodayDate();
        const lastUsed = await getData(KEYS.VOICE_LAST_USED);

        // Check if it's a new day
        if (!lastUsed || !lastUsed.startsWith(today)) {
            await saveData(KEYS.VOICE_USED_TODAY, true);
            await saveData(KEYS.VOICE_LAST_USED, new Date().toISOString());
        }
    } catch (error) {
        console.error('Error setting voice used:', error);
    }
};

export const getVoiceUsedToday = async (): Promise<boolean> => {
    try {
        const today = getTodayDate();
        const lastUsed = await getData(KEYS.VOICE_LAST_USED);

        // Check if voice was used today
        if (lastUsed && lastUsed.startsWith(today)) {
            return await getData(KEYS.VOICE_USED_TODAY) || false;
        }

        // Reset if it's a new day
        await saveData(KEYS.VOICE_USED_TODAY, false);
        return false;
    } catch (error) {
        console.error('Error getting voice used:', error);
        return false;
    }
};

// Utility functions
export const getLastUpdated = async (): Promise<string | null> => {
    return await getData(KEYS.LAST_UPDATED);
};

export const clearAllData = async (): Promise<void> => {
    try {
        await AsyncStorage.clear();
        console.log('All data cleared');
    } catch (error) {
        console.error('Error clearing data:', error);
    }
};

// Export keys for direct access if needed
export { KEYS };
