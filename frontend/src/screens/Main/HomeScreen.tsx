import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Card } from '../../components/Card';
import { theme } from '../../constants/theme';
import { useApp } from '../../context/AppContext';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

// Placeholder param list
type RootTabParamList = {
    Home: undefined;
    Tasks: undefined;
    Medication: undefined;
    Therapist: undefined;
    Dashboard: undefined;
    Settings: undefined;
};

type Props = BottomTabScreenProps<RootTabParamList, 'Home'>;

export const HomeScreen = ({ navigation }: Props) => {
    const { todayMood } = useApp();

    return (
        <ScreenWrapper>
            <View style={styles.container}>
                <View style={styles.header}>
                    <Typography variant="header" bold>MindEase</Typography>
                    {todayMood && (
                        <Typography variant="subHeader" style={{ color: theme.colors.primary }}>
                            Today you feel: {todayMood}
                        </Typography>
                    )}
                </View>

                <View style={styles.actions}>
                    <TouchableOpacity
                        style={[styles.bigButton, { backgroundColor: theme.colors.primary }]}
                        activeOpacity={0.9}
                        onPress={() => (navigation as any).navigate('VoiceAssistant')}
                    >
                        <Typography variant="header" style={{ color: 'white' }}>
                            Talk to Assistant
                        </Typography>
                        <Typography variant="body" style={{ color: 'rgba(255,255,255,0.8)' }}>
                            I'm here to listen
                        </Typography>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.bigButton, { backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border }]}
                        activeOpacity={0.9}
                        onPress={() => navigation.navigate('Tasks')}
                    >
                        <Typography variant="header" style={{ color: theme.colors.text }}>
                            Today’s Task
                        </Typography>
                        <Typography variant="body" style={{ color: theme.colors.textSecondary }}>
                            View and complete today’s task
                        </Typography>
                    </TouchableOpacity>
                </View>
            </View>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingVertical: theme.spacing.md,
    },
    header: {
        marginBottom: theme.spacing.xl,
        gap: theme.spacing.xs,
    },
    actions: {
        gap: theme.spacing.lg,
    },
    bigButton: {
        padding: theme.spacing.xl,
        borderRadius: theme.borderRadius.lg,
        alignItems: 'center',
        justifyContent: 'center',
        gap: theme.spacing.sm,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
});
