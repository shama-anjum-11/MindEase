import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Modal, Image } from 'react-native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { theme } from '../../constants/theme';
import { useApp } from '../../context/AppContext';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { saveLastTask } from '../../utils/storage';

import { getRandomTask, RandomTask } from '../../services/api';

type Props = BottomTabScreenProps<any, 'Tasks'>;

export const TasksScreen = ({ navigation }: Props) => {
    const { completeTask } = useApp();
    // We maintain local state for the task now, fetched from API
    const [task, setTask] = useState<RandomTask | null>(null);
    const [loading, setLoading] = useState(true);
    const [timeLeft, setTimeLeft] = useState(0);
    const [isActive, setIsActive] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    const fetchNewTask = async () => {
        try {
            setLoading(true);
            setIsActive(false);
            const newTask = await getRandomTask();
            setTask(newTask);
            // Convert minutes to seconds
            setTimeLeft(newTask.duration * 60);
        } catch (error) {
            console.error("Failed to fetch task", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNewTask();
    }, []);

    useEffect(() => {
        if (isActive && timeLeft > 0) {
            intervalRef.current = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            setIsActive(false);
        }
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [isActive, timeLeft]);

    const toggleTimer = () => {
        setIsActive(!isActive);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const handleFinish = async () => {
        completeTask();

        // Save to AsyncStorage
        setShowSuccess(true);
        setIsActive(false);
    };

    if (loading) {
        return (
            <ScreenWrapper>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Typography>Loading task...</Typography>
                </View>
            </ScreenWrapper>
        );
    }

    if (!task) {
        return (
            <ScreenWrapper>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Typography>Failed to load task.</Typography>
                    <Button title="Retry" onPress={fetchNewTask} />
                </View>
            </ScreenWrapper>
        );
    }

    return (
        <ScreenWrapper>
            <View style={styles.container}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: theme.spacing.lg }}>
                    <Typography variant="header">
                        Today's Task
                    </Typography>
                    <Button title="🔄 New" onPress={fetchNewTask} variant="secondary" />
                </View>

                <Card style={styles.taskCard}>
                    <Typography variant="subHeader" style={styles.title}>
                        {task.title}
                    </Typography>
                    <Typography variant="body" style={styles.desc}>
                        {task.has_timer ? `Duration: ${task.duration} mins` : "No timer needed for this task."}
                    </Typography>

                    {task.has_timer && (
                        <View style={styles.timerContainer}>
                            <Typography variant="header" style={styles.timer}>
                                {formatTime(timeLeft)}
                            </Typography>
                            <Button
                                title={isActive ? "Pause" : "Start"}
                                onPress={toggleTimer}
                                variant="outline"
                                style={styles.timerBtn}
                            />
                        </View>
                    )}
                </Card>

                <Button
                    title="Mark as Finished"
                    onPress={handleFinish}
                    style={styles.finishBtn}
                />

                <Modal visible={showSuccess} transparent animationType="fade">
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <Typography variant="header" style={{ fontSize: 40 }}>🏆</Typography>
                            <Typography variant="header">Congratulations!</Typography>
                            <Typography variant="body" align="center">
                                You have completed today’s task.
                            </Typography>
                            <Button
                                title="OK, Great!"
                                onPress={() => setShowSuccess(false)}
                                style={{ width: '100%', marginTop: theme.spacing.lg }}
                            />
                        </View>
                    </View>
                </Modal>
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
        marginBottom: theme.spacing.lg,
    },
    taskCard: {
        padding: theme.spacing.lg,
        gap: theme.spacing.md,
    },
    title: {
        color: theme.colors.primary,
    },
    desc: {
        color: theme.colors.textSecondary,
        lineHeight: 24,
    },
    timerContainer: {
        marginTop: theme.spacing.md,
        alignItems: 'center',
        gap: theme.spacing.sm,
    },
    timer: {
        fontSize: 48,
        color: theme.colors.text,
    },
    timerBtn: {
        minWidth: 100,
    },
    finishBtn: {
        marginTop: 'auto',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: theme.spacing.xl,
    },
    modalContent: {
        backgroundColor: theme.colors.surface,
        padding: theme.spacing.xl,
        borderRadius: theme.borderRadius.lg,
        alignItems: 'center',
        gap: theme.spacing.md,
        width: '100%',
    },
});
