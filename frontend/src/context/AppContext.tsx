import React, { createContext, useContext, useState, useEffect } from 'react';

// Types
export interface UserProfile {
    name: string;
    age: string;
    gender: string;
    onboardingCompleted: boolean;
}

export interface Medicine {
    id: string;
    name: string;
    time: string; // HH:MM
    calendarEventId?: string; // Track calendar event for updates
}

export interface Task {
    id: string;
    title: string;
    description: string;
    duration?: number; // minutes
    completed: boolean;
}

export interface Medication {
    id: string;
    name: string; // symbol logic handled in UI based on name/mock
    time: string;
    taken: boolean;
    date: string; // YYYY-MM-DD
}

type MoodType = 'Very Sad' | 'Sad' | 'Neutral' | 'Good' | 'Happy';

interface AppContextType {
    user: UserProfile | null;
    setUser: (user: UserProfile) => void;
    medicines: Medicine[];
    addMedicine: (medicine: Omit<Medicine, 'id'>) => void;
    editMedicine: (id: string, updates: Partial<Omit<Medicine, 'id'>>) => void;
    deleteMedicine: (id: string) => void;
    updateMedicineTiming: (id: string, newTime: string) => void;
    todayMood: MoodType | null;
    setTodayMood: (mood: MoodType) => void;
    moodHistory: Record<string, MoodType>; // date -> mood
    todayTask: Task | null;
    completeTask: () => void;
    medications: Medication[];
    markMedicationTaken: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [medicines, setMedicines] = useState<Medicine[]>([]);
    const [todayMood, setTodayMood] = useState<MoodType | null>(null);
    const [moodHistory, setMoodHistory] = useState<Record<string, MoodType>>({});

    // Mock Initial Task
    const [todayTask, setTodayTask] = useState<Task | null>({
        id: '1',
        title: 'Morning Breathing',
        description: 'Take 5 minutes to practice deep breathing.',
        duration: 5,
        completed: false,
    });

    const [medications, setMedications] = useState<Medication[]>([]);

    // Initialize daily medications based on medicines for "today"
    useEffect(() => {
        if (medicines.length > 0) {
            const today = new Date().toISOString().split('T')[0];
            const dailyMeds = medicines.map(med => ({
                id: `${med.id}_${today}`,
                name: med.name,
                time: med.time,
                taken: false,
                date: today
            }));
            setMedications(dailyMeds);
        }
    }, [medicines]);

    // Medicine CRUD operations
    const addMedicine = (medicine: Omit<Medicine, 'id'>) => {
        const newMedicine: Medicine = {
            ...medicine,
            id: `med_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        };
        setMedicines(prev => [...prev, newMedicine]);
    };

    const editMedicine = (id: string, updates: Partial<Omit<Medicine, 'id'>>) => {
        setMedicines(prev => prev.map(med =>
            med.id === id ? { ...med, ...updates } : med
        ));
    };

    const deleteMedicine = (id: string) => {
        setMedicines(prev => prev.filter(med => med.id !== id));
    };

    const updateMedicineTiming = (id: string, newTime: string) => {
        setMedicines(prev => prev.map(med =>
            med.id === id ? { ...med, time: newTime } : med
        ));
    };

    const updateMood = (mood: MoodType) => {
        setTodayMood(mood);
        const today = new Date().toISOString().split('T')[0];
        setMoodHistory(prev => ({ ...prev, [today]: mood }));
    };

    const completeTask = () => {
        if (todayTask) {
            setTodayTask({ ...todayTask, completed: true });
        }
    };

    const markMedicationTaken = (id: string) => {
        setMedications(prev => prev.map(m => m.id === id ? { ...m, taken: true } : m));
    };

    return (
        <AppContext.Provider
            value={{
                user,
                setUser,
                medicines,
                addMedicine,
                editMedicine,
                deleteMedicine,
                updateMedicineTiming,
                todayMood,
                setTodayMood: updateMood,
                moodHistory,
                todayTask,
                completeTask,
                medications,
                markMedicationTaken,
            }}
        >
            {children}
        </AppContext.Provider>
    );
};

export const useApp = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useApp must be used within an AppProvider');
    }
    return context;
};
