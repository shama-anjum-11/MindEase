import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { theme } from '../../constants/theme';
import { useApp } from '../../context/AppContext';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { saveMood } from '../../utils/storage';

type RootStackParamList = {
    MoodCheckin: undefined;
    Main: undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, 'MoodCheckin'>;

const MOODS = [
    { label: 'Very Sad', emoji: '😢', color: theme.colors.mood.verySad, value: 'Very Sad' },
    { label: 'Sad', emoji: '😞', color: theme.colors.mood.sad, value: 'Sad' },
    { label: 'Neutral', emoji: '😐', color: theme.colors.mood.neutral, value: 'Neutral' },
    { label: 'Good', emoji: '🙂', color: theme.colors.mood.good, value: 'Good' },
    { label: 'Happy', emoji: '😁', color: theme.colors.mood.happy, value: 'Happy' },
] as const;

export const MoodCheckinScreen = ({ navigation }: Props) => {
    const { user, setTodayMood } = useApp();
    const [selectedMoodIndex, setSelectedMoodIndex] = useState(2); // Start at Neutral

    const selectedMood = MOODS[selectedMoodIndex];

    const handleConfirm = async () => {
        // Save to context
        setTodayMood(selectedMood.value);

        // Save to AsyncStorage
        await saveMood(selectedMood.emoji);

        navigation.navigate('Main');
    };

    return (
        <ScreenWrapper>
            <View style={styles.container}>
                <View style={styles.header}>
                    <Typography variant="header" align="center">
                        Welcome to MindEase, {user?.name || 'User'}
                    </Typography>
                    <Typography variant="subHeader" align="center" style={styles.subHeader}>
                        How do you feel today?
                    </Typography>
                </View>

                <View style={styles.moodDisplay}>
                    <Text style={styles.emoji}>{selectedMood.emoji}</Text>
                    <Typography variant="header" style={{ color: selectedMood.color }}>
                        {selectedMood.label}
                    </Typography>
                </View>

                <View style={styles.sliderContainer}>
                    <View style={styles.sliderTrack}>
                        {MOODS.map((m, index) => (
                            <TouchableOpacity
                                key={m.label}
                                style={[
                                    styles.moodDot,
                                    { backgroundColor: m.color },
                                    selectedMoodIndex === index && styles.selectedDot
                                ]}
                                onPress={() => setSelectedMoodIndex(index)}
                            />
                        ))}
                    </View>
                    <Typography variant="caption" align="center" style={styles.hint}>
                        Tap to select
                    </Typography>
                </View>

                <Button
                    title={`I feel ${selectedMood.label}`}
                    onPress={handleConfirm}
                    style={{ backgroundColor: selectedMood.color }}
                />
            </View>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'space-between',
        paddingVertical: theme.spacing.xl,
    },
    header: {
        gap: theme.spacing.md,
    },
    subHeader: {
        color: theme.colors.textSecondary,
    },
    moodDisplay: {
        alignItems: 'center',
        gap: theme.spacing.md,
    },
    emoji: {
        fontSize: 100,
    },
    sliderContainer: {
        alignItems: 'center',
    },
    sliderTrack: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        paddingHorizontal: theme.spacing.xl,
        marginBottom: theme.spacing.sm,
    },
    moodDot: {
        width: 40,
        height: 40,
        borderRadius: 20,
        opacity: 0.5,
    },
    selectedDot: {
        opacity: 1,
        transform: [{ scale: 1.2 }],
        borderWidth: 2,
        borderColor: theme.colors.text,
    },
    hint: {
        marginTop: theme.spacing.md,
    },
});
