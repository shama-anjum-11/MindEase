import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { HomeScreen } from '../screens/Main/HomeScreen';
import { TasksScreen } from '../screens/Main/TasksScreen';
import { MedicationScreen } from '../screens/Main/MedicationScreen';
import { TherapistScreen } from '../screens/Main/TherapistScreen';
import { DashboardScreen } from '../screens/Main/DashboardScreen';
import { SettingsScreen } from '../screens/Main/SettingsScreen';
import { VoiceAssistantScreen } from '../screens/Main/VoiceAssistantScreen';
import { EditPrescriptionScreen } from '../screens/Main/EditPrescriptionScreen';
import { MoodCalendarScreen } from '../screens/Main/MoodCalendarScreen';
import { theme } from '../constants/theme';
import { View, Text } from 'react-native';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

import { Home, CheckSquare, Pill, User, BarChart2, Settings } from 'lucide-react-native';

const TabIcon = ({ name, color, focused }: { name: string; color: string; focused: boolean }) => {
    const icons: any = {
        Home: Home,
        Tasks: CheckSquare,
        Medication: Pill,
        Therapist: User,
        Dashboard: BarChart2,
        Settings: Settings
    };
    const Icon = icons[name];
    return <Icon color={color} size={24} strokeWidth={focused ? 2.5 : 2} />;
};

import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Home Stack Navigator (includes Voice Assistant)
const HomeStack = () => {
    return (
        <Stack.Navigator
            screenOptions={{ headerShown: false }}
            initialRouteName="HomeMain"
        >
            <Stack.Screen
                name="HomeMain"
                component={HomeScreen as any}
                options={{ title: 'Home' }}
            />
            <Stack.Screen name="VoiceAssistant" component={VoiceAssistantScreen} />
        </Stack.Navigator>
    );
};

// Settings Stack Navigator (includes Edit Prescription and Mood Calendar)
const SettingsStack = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="SettingsMain" component={SettingsScreen} />
            <Stack.Screen name="EditPrescription" component={EditPrescriptionScreen} />
            <Stack.Screen name="MoodCalendar" component={MoodCalendarScreen} />
        </Stack.Navigator>
    );
};

export const MainNavigator = () => {
    const insets = useSafeAreaInsets();
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: theme.colors.surface,
                    borderTopWidth: 1,
                    borderTopColor: theme.colors.border,
                    height: 60 + insets.bottom,
                    paddingBottom: insets.bottom + 8,
                    paddingTop: 8,
                },
                tabBarActiveTintColor: theme.colors.primary,
                tabBarInactiveTintColor: theme.colors.textSecondary,
                tabBarIcon: ({ color, focused }) => (
                    <TabIcon name={route.name as any} color={color} focused={focused} />
                ),
                tabBarLabelStyle: {
                    fontSize: 10,
                    fontWeight: '500',
                }
            })}
        >
            <Tab.Screen name="Home" component={HomeStack} />
            <Tab.Screen name="Tasks" component={TasksScreen} options={{ title: 'Task' }} />
            <Tab.Screen name="Medication" component={MedicationScreen} />
            <Tab.Screen name="Therapist" component={TherapistScreen} />
            <Tab.Screen name="Dashboard" component={DashboardScreen} />
            <Tab.Screen name="Settings" component={SettingsStack} />
        </Tab.Navigator>
    );
};
