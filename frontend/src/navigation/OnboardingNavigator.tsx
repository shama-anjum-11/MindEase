import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { WelcomeScreen } from '../screens/Onboarding/WelcomeScreen';
import { SignupScreen } from '../screens/Onboarding/SignupScreen';
import { NameScreen } from '../screens/Onboarding/NameScreen';
import { GenderScreen } from '../screens/Onboarding/GenderScreen';
import { AgeScreen } from '../screens/Onboarding/AgeScreen';
import { PrescriptionEntryScreen } from '../screens/Onboarding/PrescriptionEntryScreen';

// Define the param list
export type OnboardingStackParamList = {
    Welcome: undefined;
    Signup: undefined;
    Name: undefined;
    Gender: undefined;
    Age: undefined;
    PrescriptionEntry: undefined;
};

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

export const OnboardingNavigator = () => {
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: 'white' }
            }}
            initialRouteName="Welcome"
        >
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
            <Stack.Screen name="Name" component={NameScreen} />
            <Stack.Screen name="Gender" component={GenderScreen} />
            <Stack.Screen name="Age" component={AgeScreen} />
            <Stack.Screen name="PrescriptionEntry" component={PrescriptionEntryScreen} />
        </Stack.Navigator>
    );
};
