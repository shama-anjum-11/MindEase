import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Dimensions, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LineChart } from 'react-native-chart-kit';
import { Svg, Polygon, Circle, Line as SvgLine, Text as SvgText } from 'react-native-svg';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Card } from '../../components/Card';
import { theme } from '../../constants/theme';
import { getTodayMood, getMoodHistory, getLastTask, getVoiceUsedToday } from '../../utils/storage';

// Custom Radar Chart Component
const RadarChartComponent: React.FC<{ data: { labels: string[]; data: number[] } }> = ({ data }) => {
    const size = 300;
    const center = size / 2;
    const maxRadius = 90;
    const levels = 5;
    const angleStep = (2 * Math.PI) / data.labels.length;

    // Calculate points for the data polygon
    const dataPoints = data.data.map((value, index) => {
        const angle = index * angleStep - Math.PI / 2;
        const radius = (value / 100) * maxRadius;
        const x = center + radius * Math.cos(angle);
        const y = center + radius * Math.sin(angle);
        return `${x},${y}`;
    }).join(' ');

    return (
        <Svg width={size} height={size}>
            {/* Grid circles */}
            {Array.from({ length: levels }).map((_, i) => (
                <Circle
                    key={`circle-${i}`}
                    cx={center}
                    cy={center}
                    r={((i + 1) / levels) * maxRadius}
                    stroke={theme.colors.border}
                    strokeWidth="1"
                    fill="none"
                    opacity={0.3}
                />
            ))}

            {/* Axis lines */}
            {data.labels.map((_, index) => {
                const angle = index * angleStep - Math.PI / 2;
                const x = center + maxRadius * Math.cos(angle);
                const y = center + maxRadius * Math.sin(angle);
                return (
                    <SvgLine
                        key={`axis-${index}`}
                        x1={center}
                        y1={center}
                        x2={x}
                        y2={y}
                        stroke={theme.colors.border}
                        strokeWidth="1"
                        opacity={0.3}
                    />
                );
            })}

            {/* Data polygon */}
            <Polygon
                points={dataPoints}
                fill={theme.colors.primary}
                fillOpacity={0.3}
                stroke={theme.colors.primary}
                strokeWidth="2"
            />

            {/* Data points */}
            {data.data.map((value, index) => {
                const angle = index * angleStep - Math.PI / 2;
                const radius = (value / 100) * maxRadius;
                const x = center + radius * Math.cos(angle);
                const y = center + radius * Math.sin(angle);
                return (
                    <Circle
                        key={`point-${index}`}
                        cx={x}
                        cy={y}
                        r="4"
                        fill={theme.colors.primary}
                    />
                );
            })}

            {/* Labels */}
            {data.labels.map((label, index) => {
                const angle = index * angleStep - Math.PI / 2;
                const labelRadius = maxRadius + 20;
                const x = center + labelRadius * Math.cos(angle);
                const y = center + labelRadius * Math.sin(angle);

                // Adjust text anchor based on position
                let textAnchor: 'start' | 'middle' | 'end' = 'middle';
                if (x < center - 10) textAnchor = 'end';
                else if (x > center + 10) textAnchor = 'start';

                return (
                    <SvgText
                        key={`label-${index}`}
                        x={x}
                        y={y}
                        fill={theme.colors.text}
                        fontSize="12"
                        fontWeight="500"
                        textAnchor={textAnchor}
                    >
                        {label}
                    </SvgText>
                );
            })}
        </Svg>
    );
};

export const DashboardScreen = () => {
    const [todayMood, setTodayMood] = useState<string | null>(null);
    const [moodHistory, setMoodHistory] = useState<{ [date: string]: string }>({});
    const [lastTask, setLastTask] = useState<{ task: string; date: string } | null>(null);
    const [voiceUsed, setVoiceUsed] = useState<boolean>(false);
    const [refreshing, setRefreshing] = useState(false);
    const [moodTrackerPeriod, setMoodTrackerPeriod] = useState<'weekly' | 'monthly' | 'yearly'>('weekly');

    const loadData = async () => {
        try {
            const [mood, history, task, voice] = await Promise.all([
                getTodayMood(),
                getMoodHistory(),
                getLastTask(),
                getVoiceUsedToday(),
            ]);

            setTodayMood(mood);
            setMoodHistory(history);
            setLastTask(task);
            setVoiceUsed(voice);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        }
    };

    // Load data when screen comes into focus
    useFocusEffect(
        React.useCallback(() => {
            loadData();
        }, [])
    );

    // Initial load
    useEffect(() => {
        loadData();
    }, []);

    const onRefresh = async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    };

    // Get recent mood history (last 30 days)
    const getRecentMoods = () => {
        const moods: string[] = [];
        const today = new Date();

        for (let i = 29; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            moods.push(moodHistory[dateStr] || '');
        }

        return moods;
    };

    const recentMoods = getRecentMoods();
    const moodCount = Object.keys(moodHistory).length;

    // Growth Areas Data (placeholder values 0-100)
    const growthAreasData = {
        labels: ['Mental Health', 'Stress', 'Self-aware', 'Development', 'Growth'],
        data: [75, 60, 80, 65, 70], // Placeholder values
    };

    // Mood Tracker Data based on selected period
    const getMoodTrackerData = () => {
        const today = new Date();
        let labels: string[] = [];
        let data: number[] = [];

        if (moodTrackerPeriod === 'weekly') {
            // Last 7 days
            for (let i = 6; i >= 0; i--) {
                const date = new Date(today);
                date.setDate(date.getDate() - i);
                const dateStr = date.toISOString().split('T')[0];
                const dayLabel = date.toLocaleDateString('en-US', { weekday: 'short' });
                labels.push(dayLabel);
                // Placeholder: random value if mood exists, 0 otherwise
                data.push(moodHistory[dateStr] ? Math.random() * 5 + 3 : 0);
            }
        } else if (moodTrackerPeriod === 'monthly') {
            // Last 4 weeks
            for (let i = 3; i >= 0; i--) {
                const weekStart = new Date(today);
                weekStart.setDate(weekStart.getDate() - (i * 7));
                labels.push(`Week ${4 - i}`);
                // Placeholder data
                data.push(Math.random() * 5 + 3);
            }
        } else {
            // Last 12 months
            for (let i = 11; i >= 0; i--) {
                const month = new Date(today);
                month.setMonth(month.getMonth() - i);
                labels.push(month.toLocaleDateString('en-US', { month: 'short' }));
                // Placeholder data
                data.push(Math.random() * 5 + 3);
            }
        }

        return { labels, data };
    };

    const moodTrackerData = getMoodTrackerData();

    return (
        <ScreenWrapper>
            <ScrollView
                contentContainerStyle={styles.container}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                <Typography variant="header" style={styles.header}>Dashboard</Typography>

                {/* Today's Mood */}
                <View style={styles.section}>
                    <Typography variant="subHeader" style={styles.sectionTitle}>Today's Mood</Typography>
                    <Card style={styles.moodCard}>
                        {todayMood ? (
                            <>
                                <Typography style={{ fontSize: 64 }}>{todayMood}</Typography>
                                <Typography variant="caption" color={theme.colors.textSecondary} style={{ marginTop: 8 }}>
                                    You're feeling {todayMood} today
                                </Typography>
                            </>
                        ) : (
                            <>
                                <Typography style={{ fontSize: 48 }}>😊</Typography>
                                <Typography variant="caption" color={theme.colors.textSecondary} style={{ marginTop: 8 }}>
                                    Track your mood today
                                </Typography>
                            </>
                        )}
                    </Card>
                </View>

                {/* Activity Status */}
                <View style={styles.section}>
                    <Typography variant="subHeader" style={styles.sectionTitle}>Today's Activity</Typography>
                    <View style={styles.statusGrid}>
                        <Card style={styles.statusCard}>
                            <Typography variant="caption" color={theme.colors.textSecondary}>Mood Tracked</Typography>
                            <Typography variant="subHeader" style={{ marginTop: 4 }}>
                                {todayMood ? '✅' : '⏳'}
                            </Typography>
                        </Card>
                        <Card style={styles.statusCard}>
                            <Typography variant="caption" color={theme.colors.textSecondary}>Voice Assistant</Typography>
                            <Typography variant="subHeader" style={{ marginTop: 4 }}>
                                {voiceUsed ? '✅' : '⏳'}
                            </Typography>
                        </Card>
                    </View>
                </View>

                {/* Growth Areas Radar Chart */}
                <View style={styles.section}>
                    <Typography variant="subHeader" style={styles.sectionTitle}>Growth Areas</Typography>
                    <Card style={styles.chartCard}>
                        <RadarChartComponent data={growthAreasData} />
                    </Card>
                </View>

                {/* Mood Tracker */}
                <View style={styles.section}>
                    <Typography variant="subHeader" style={styles.sectionTitle}>Mood Tracker</Typography>

                    {/* Toggle Buttons */}
                    <View style={styles.toggleContainer}>
                        <TouchableOpacity
                            style={[styles.toggleButton, moodTrackerPeriod === 'weekly' && styles.toggleButtonActive]}
                            onPress={() => setMoodTrackerPeriod('weekly')}
                        >
                            <Typography
                                variant="caption"
                                color={moodTrackerPeriod === 'weekly' ? theme.colors.background : theme.colors.text}
                            >
                                Weekly
                            </Typography>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.toggleButton, moodTrackerPeriod === 'monthly' && styles.toggleButtonActive]}
                            onPress={() => setMoodTrackerPeriod('monthly')}
                        >
                            <Typography
                                variant="caption"
                                color={moodTrackerPeriod === 'monthly' ? theme.colors.background : theme.colors.text}
                            >
                                Monthly
                            </Typography>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.toggleButton, moodTrackerPeriod === 'yearly' && styles.toggleButtonActive]}
                            onPress={() => setMoodTrackerPeriod('yearly')}
                        >
                            <Typography
                                variant="caption"
                                color={moodTrackerPeriod === 'yearly' ? theme.colors.background : theme.colors.text}
                            >
                                Yearly
                            </Typography>
                        </TouchableOpacity>
                    </View>

                    <Card style={styles.chartCard}>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={{ paddingRight: 20 }}
                        >
                            <LineChart
                                data={{
                                    labels: moodTrackerData.labels,
                                    datasets: [{
                                        data: moodTrackerData.data,
                                    }],
                                }}
                                width={Math.max(Dimensions.get('window').width - 32, moodTrackerData.labels.length * 60)}
                                height={220}
                                chartConfig={{
                                    backgroundColor: theme.colors.surface,
                                    backgroundGradientFrom: theme.colors.surface,
                                    backgroundGradientTo: theme.colors.surface,
                                    decimalPlaces: 1,
                                    color: (opacity = 1) => `rgba(99, 102, 241, ${opacity})`,
                                    labelColor: (opacity = 1) => theme.colors.text,
                                    style: {
                                        borderRadius: 16,
                                    },
                                    propsForDots: {
                                        r: '6',
                                        strokeWidth: '2',
                                        stroke: theme.colors.primary,
                                    },
                                }}
                                bezier
                                style={styles.chart}
                            />
                        </ScrollView>
                    </Card>
                </View>

                {/* Last Task */}
                {lastTask && (
                    <View style={styles.section}>
                        <Typography variant="subHeader" style={styles.sectionTitle}>Last Task</Typography>
                        <Card style={styles.taskCard}>
                            <Typography variant="body" style={{ marginBottom: 4 }}>
                                {lastTask.task}
                            </Typography>
                            <Typography variant="caption" color={theme.colors.textSecondary}>
                                {lastTask.date ? new Date(lastTask.date).toLocaleDateString() : 'Recently'}
                            </Typography>
                        </Card>
                    </View>
                )}

                {/* Mood Calendar Preview */}
                <View style={styles.section}>
                    <View style={styles.rowHeader}>
                        <Typography variant="subHeader">Mood Calendar</Typography>
                        <Typography variant="caption" color={theme.colors.primary}>
                            {moodCount} {moodCount === 1 ? 'day' : 'days'} tracked
                        </Typography>
                    </View>
                    <View style={styles.calendarGrid}>
                        {recentMoods.map((mood, i) => (
                            <View key={i} style={styles.dayCell}>
                                <Typography style={{ fontSize: 16 }}>
                                    {mood || '·'}
                                </Typography>
                            </View>
                        ))}
                    </View>
                </View>

            </ScrollView>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingBottom: theme.spacing.xl,
    },
    header: {
        marginBottom: theme.spacing.lg,
    },
    section: {
        marginBottom: theme.spacing.xl,
    },
    sectionTitle: {
        marginBottom: theme.spacing.md,
    },
    rowHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.md,
    },
    moodCard: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: theme.spacing.xl,
    },
    statusGrid: {
        flexDirection: 'row',
        gap: theme.spacing.md,
    },
    statusCard: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: theme.spacing.lg,
    },
    taskCard: {
        padding: theme.spacing.md,
    },
    calendarGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    dayCell: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.colors.surface,
        borderRadius: 8,
    },
    chartCard: {
        padding: theme.spacing.md,
        alignItems: 'center',
        justifyContent: 'center',
    },
    chart: {
        borderRadius: 16,
    },
    toggleContainer: {
        flexDirection: 'row',
        gap: theme.spacing.sm,
        marginBottom: theme.spacing.md,
    },
    toggleButton: {
        flex: 1,
        paddingVertical: theme.spacing.sm,
        paddingHorizontal: theme.spacing.md,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: theme.colors.border,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.surface,
    },
    toggleButtonActive: {
        backgroundColor: theme.colors.primary,
        borderColor: theme.colors.primary,
    },
});
