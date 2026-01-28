import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { OnboardingNavigator } from './OnboardingNavigator';
import { MainNavigator } from './MainNavigator';
import { MoodCheckinScreen } from '../screens/Main/MoodCheckinScreen';
import { useApp } from '../context/AppContext';
import { View, ActivityIndicator } from 'react-native';
import { theme } from '../constants/theme';

const Stack = createNativeStackNavigator();

export const AppNavigator = () => {
    const { user } = useApp();

    // In a real app we might check loading state first
    // if (loading) return <SplashScreen />;

    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            {/* If onboarding not completed, show Onboarding Stack */}
            {!user?.onboardingCompleted ? (
                <Stack.Screen name="Onboarding" component={OnboardingNavigator} />
            ) : (
                /* If completed, we show MoodCheckin first (Interstitial), then Main */
                /* Actually, logic says after onboarding or daily launch -> MoodCheckin -> Main */
                /* For simplicity here, we can make MoodCheckin the start of the 'Authenticated' flow */
                <>
                    <Stack.Screen name="MoodCheckin" component={MoodCheckinScreen as any} />
                    <Stack.Screen name="Main" component={MainNavigator} />
                </>
            )}
        </Stack.Navigator>
    );
};
