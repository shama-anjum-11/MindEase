import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Text, TouchableOpacity } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { useFocusEffect } from '@react-navigation/native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Card } from '../../components/Card';
import { theme } from '../../constants/theme';
import { useApp } from '../../context/AppContext';
import { getMoodHistory } from '../../utils/storage';

const MOODS = [
    { label: 'Very Sad', emoji: '😢', color: theme.colors.mood.verySad, value: 'Very Sad' },
    { label: 'Sad', emoji: '😞', color: theme.colors.mood.sad, value: 'Sad' },
    { label: 'Neutral', emoji: '😐', color: theme.colors.mood.neutral, value: 'Neutral' },
    { label: 'Good', emoji: '🙂', color: theme.colors.mood.good, value: 'Good' },
    { label: 'Happy', emoji: '😁', color: theme.colors.mood.happy, value: 'Happy' },
] as const;

const getMoodColor = (mood: string) => {
    return MOODS.find(m => m.value === mood)?.color || theme.colors.mood.neutral;
};

// Helper to get emoji from mood value
const getMoodEmoji = (mood: string) => {
    // If it's already an emoji (simple check for common emoji range)
    if (mood && mood.length <= 2) {
        return mood;
    }
    // Otherwise find by value
    return MOODS.find(m => m.value === mood)?.emoji || mood;
};

export const MoodCalendarScreen = ({ navigation }: any) => {
    const { moodHistory: contextMoodHistory } = useApp();
    const [moodHistory, setMoodHistory] = useState<{ [date: string]: string }>({});
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

    const loadMoodHistory = async () => {
        const history = await getMoodHistory();
        setMoodHistory(history);
    };

    // Load on mount
    useEffect(() => {
        loadMoodHistory();
    }, []);

    // Reload when screen comes into focus
    useFocusEffect(
        React.useCallback(() => {
            loadMoodHistory();
        }, [])
    );

    // Prepare marked dates for calendar
    const markedDates: any = {};
    Object.keys(moodHistory).forEach(date => {
        const mood = moodHistory[date];
        const emoji = getMoodEmoji(mood);
        markedDates[date] = {
            selected: true,
            selectedColor: theme.colors.primary,
            marked: true,
            customStyles: {
                text: {
                    color: theme.colors.text,
                }
            }
        };
    });

    // Mark today specially
    const today = new Date().toISOString().split('T')[0];
    if (markedDates[today]) {
        markedDates[today] = {
            ...markedDates[today],
            selected: true,
            selectedColor: markedDates[today].selectedColor,
        };
    }

    return (
        <ScreenWrapper>
            <View style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <Typography style={{ fontSize: 24 }}>←</Typography>
                    </TouchableOpacity>
                    <Typography variant="header">Mood Calendar</Typography>
                </View>

                <ScrollView>
                    <Calendar
                        markedDates={markedDates}
                        onDayPress={(day: DateData) => setSelectedDate(day.dateString)}
                        theme={{
                            backgroundColor: theme.colors.background,
                            calendarBackground: theme.colors.surface,
                            textSectionTitleColor: theme.colors.text,
                            selectedDayBackgroundColor: theme.colors.primary,
                            selectedDayTextColor: '#ffffff',
                            todayTextColor: theme.colors.primary,
                            dayTextColor: theme.colors.text,
                            textDisabledColor: theme.colors.textSecondary,
                            monthTextColor: theme.colors.text,
                            textMonthFontSize: 18,
                            textDayFontSize: 14,
                        }}
                    />

                    <Card style={{ marginTop: theme.spacing.lg }}>
                        <Typography variant="subHeader" style={{ marginBottom: theme.spacing.md }}>
                            Mood Legend
                        </Typography>
                        {MOODS.map(mood => (
                            <View key={mood.value} style={styles.legendRow}>
                                <View style={[styles.legendDot, { backgroundColor: mood.color }]} />
                                <Text style={styles.legendEmoji}>{mood.emoji}</Text>
                                <Typography variant="body">{mood.label}</Typography>
                            </View>
                        ))}
                    </Card>

                    {moodHistory[selectedDate] && (
                        <Card style={{ marginTop: theme.spacing.md }}>
                            <Typography variant="subHeader">
                                {selectedDate === today ? "Today's Mood" : `Mood on ${selectedDate}`}
                            </Typography>
                            <View style={styles.selectedMoodDisplay}>
                                <Text style={{ fontSize: 48 }}>
                                    {MOODS.find(m => m.value === moodHistory[selectedDate])?.emoji}
                                </Text>
                                <Typography variant="header" style={{ color: getMoodColor(moodHistory[selectedDate]) }}>
                                    {moodHistory[selectedDate]}
                                </Typography>
                            </View>
                        </Card>
                    )}
                </ScrollView>
            </View>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
        marginBottom: theme.spacing.lg,
    },
    backBtn: {
        padding: theme.spacing.sm,
    },
    legendRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.sm,
        marginBottom: theme.spacing.sm,
    },
    legendDot: {
        width: 16,
        height: 16,
        borderRadius: 8,
    },
    legendEmoji: {
        fontSize: 20,
    },
    selectedMoodDisplay: {
        alignItems: 'center',
        marginTop: theme.spacing.md,
        gap: theme.spacing.sm,
    },
});
