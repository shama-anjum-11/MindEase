import React, { useState } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, ScrollView, Alert, TextInput, Modal } from 'react-native';
import * as Calendar from 'expo-calendar';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { theme } from '../../constants/theme';
import { useApp } from '../../context/AppContext';

export const MedicationScreen = () => {
    const { medications, markMedicationTaken, medicines, addMedicine, deleteMedicine } = useApp();
    const [activeTab, setActiveTab] = useState<'Today' | 'Calendar'>('Today');
    const [calendarPermission, setCalendarPermission] = useState(false);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newMedName, setNewMedName] = useState('');
    const [newMedTime, setNewMedTime] = useState('09:00');

    const requestCalendarPermission = async () => {
        const { status } = await Calendar.requestCalendarPermissionsAsync();
        if (status === 'granted') {
            setCalendarPermission(true);
            return true;
        } else {
            Alert.alert('Permission Denied', 'Calendar permission is needed to create medication reminders.');
            return false;
        }
    };

    const createMedicationReminder = async (medName: string, time: string) => {
        const hasPermission = calendarPermission || await requestCalendarPermission();
        if (!hasPermission) return;

        try {
            const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
            const defaultCalendar = calendars.find(cal => cal.isPrimary) || calendars[0];

            if (!defaultCalendar) {
                Alert.alert('Error', 'No calendar found on device.');
                return;
            }

            // Parse time (assuming HH:MM format)
            const [hours, minutes] = time.split(':').map(Number);
            const startDate = new Date();
            startDate.setHours(hours, minutes, 0, 0);
            const endDate = new Date(startDate.getTime() + 15 * 60000); // 15 min duration

            const eventId = await Calendar.createEventAsync(defaultCalendar.id, {
                title: `Take ${medName}`,
                startDate,
                endDate,
                alarms: [{ relativeOffset: 0 }], // Alert at event time
                recurrenceRule: {
                    frequency: Calendar.Frequency.DAILY,
                    interval: 1,
                },
            });

            Alert.alert('Success', `Reminder created for ${medName} at ${time} daily!`);
        } catch (error) {
            Alert.alert('Error', 'Failed to create calendar event.');
            console.error(error);
        }
    };

    const handleAddMedicine = () => {
        if (!newMedName.trim()) {
            Alert.alert('Error', 'Please enter a medicine name');
            return;
        }
        addMedicine({ name: newMedName, time: newMedTime });
        setNewMedName('');
        setNewMedTime('09:00');
        setShowAddForm(false);
        Alert.alert('Success', 'Medicine added successfully!');
    };

    const handleDeleteMedicine = (id: string, name: string) => {
        Alert.alert(
            'Delete Medicine',
            `Are you sure you want to delete ${name}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => deleteMedicine(id)
                }
            ]
        );
    };

    return (
        <ScreenWrapper>
            <View style={styles.container}>
                <Typography variant="header" style={styles.header}>Medication</Typography>

                <View style={styles.tabs}>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'Today' && styles.activeTab]}
                        onPress={() => setActiveTab('Today')}
                    >
                        <Typography variant="body" color={activeTab === 'Today' ? theme.colors.primary : theme.colors.textSecondary}>
                            Today's Medication
                        </Typography>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'Calendar' && styles.activeTab]}
                        onPress={() => setActiveTab('Calendar')}
                    >
                        <Typography variant="body" color={activeTab === 'Calendar' ? theme.colors.primary : theme.colors.textSecondary}>
                            Medication Calendar
                        </Typography>
                    </TouchableOpacity>
                </View>

                {activeTab === 'Today' ? (
                    <View style={{ flex: 1 }}>
                        <View style={styles.headerRow}>
                            <Typography variant="subHeader" color={theme.colors.primary}>
                                Your Medicines ({medicines.length})
                            </Typography>
                            <Button
                                title="+ Add Medicine"
                                onPress={() => setShowAddForm(true)}
                                variant="primary"
                                style={styles.addBtn}
                            />
                        </View>

                        {medicines.length > 0 && (
                            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 20 }}>
                                {medicines.map(medicine => (
                                    <Card key={medicine.id} style={styles.prescriptionCard}>
                                        <View style={styles.medicineHeader}>
                                            <View style={{ flex: 1 }}>
                                                <Typography variant="body" bold>{medicine.name}</Typography>
                                                <Typography variant="caption" color={theme.colors.textSecondary}>
                                                    Time: {medicine.time}
                                                </Typography>
                                            </View>
                                            <TouchableOpacity
                                                onPress={() => handleDeleteMedicine(medicine.id, medicine.name)}
                                                style={styles.deleteBtn}
                                            >
                                                <Typography style={{ fontSize: 20 }}>🗑️</Typography>
                                            </TouchableOpacity>
                                        </View>
                                        <Button
                                            title="Add to Calendar"
                                            onPress={() => createMedicationReminder(medicine.name, medicine.time)}
                                            variant="secondary"
                                            style={{ marginTop: theme.spacing.md }}
                                        />
                                    </Card>
                                ))}
                            </ScrollView>
                        )}

                        {medications.length > 0 && (
                            <>
                                <Typography variant="subHeader" style={{ marginTop: 20, marginBottom: 10 }}>
                                    Today's Schedule
                                </Typography>
                                <FlatList
                                    data={medications}
                                    keyExtractor={item => item.id}
                                    contentContainerStyle={styles.list}
                                    renderItem={({ item }) => (
                                        <Card style={styles.medCard}>
                                            <View style={styles.iconPlaceholder}>
                                                <Typography style={{ fontSize: 28 }}>💊</Typography>
                                            </View>
                                            <View style={styles.medInfo}>
                                                <Typography variant="body" bold>{item.name}</Typography>
                                                <Typography variant="caption" color={theme.colors.textSecondary}>{item.time}</Typography>
                                            </View>
                                            <Button
                                                title={item.taken ? '✓ Taken' : 'Mark Taken'}
                                                onPress={() => !item.taken && markMedicationTaken(item.id)}
                                                disabled={item.taken}
                                                variant={item.taken ? 'outline' : 'primary'}
                                                style={styles.takenBtn}
                                            />
                                        </Card>
                                    )}
                                />
                            </>
                        )}
                    </View>
                ) : (
                    <ScrollView contentContainerStyle={styles.calendarView}>
                        <Typography variant="subHeader" style={styles.calendarTitle}>January 2026</Typography>
                        <View style={styles.calendar}>
                            {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
                                <View key={day} style={styles.calendarDay}>
                                    <Typography variant="caption">{day}</Typography>
                                    {day % 2 === 0 && <Typography style={{ fontSize: 12 }}>✓</Typography>}
                                </View>
                            ))}
                        </View>
                        <Typography variant="caption" color={theme.colors.textSecondary} style={{ marginTop: theme.spacing.md }}>
                            ✓ = Medication taken
                        </Typography>
                    </ScrollView>
                )}
            </View>

            {/* Add Medicine Modal */}
            <Modal visible={showAddForm} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Typography variant="header" style={{ marginBottom: 20 }}>Add New Medicine</Typography>

                        <Typography variant="body" style={{ marginBottom: 8 }}>Medicine Name</Typography>
                        <TextInput
                            style={styles.input}
                            value={newMedName}
                            onChangeText={setNewMedName}
                            placeholder="Enter medicine name"
                            placeholderTextColor={theme.colors.textSecondary}
                        />

                        <Typography variant="body" style={{ marginBottom: 8, marginTop: 16 }}>Time</Typography>
                        <TextInput
                            style={styles.input}
                            value={newMedTime}
                            onChangeText={setNewMedTime}
                            placeholder="HH:MM"
                            placeholderTextColor={theme.colors.textSecondary}
                        />

                        <View style={styles.modalActions}>
                            <Button
                                title="Cancel"
                                onPress={() => {
                                    setShowAddForm(false);
                                    setNewMedName('');
                                    setNewMedTime('09:00');
                                }}
                                variant="outline"
                                style={{ flex: 1 }}
                            />
                            <Button
                                title="Add Medicine"
                                onPress={handleAddMedicine}
                                variant="primary"
                                style={{ flex: 1 }}
                            />
                        </View>
                    </View>
                </View>
            </Modal>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        marginBottom: theme.spacing.md,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.md,
    },
    addBtn: {
        paddingHorizontal: theme.spacing.md,
        paddingVertical: theme.spacing.sm,
    },
    tabs: {
        flexDirection: 'row',
        gap: theme.spacing.sm,
        marginBottom: theme.spacing.md,
    },
    tab: {
        flex: 1,
        paddingVertical: theme.spacing.sm,
        alignItems: 'center',
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    activeTab: {
        borderBottomColor: theme.colors.primary,
    },
    prescriptionCard: {
        marginBottom: theme.spacing.md,
        padding: theme.spacing.md,
    },
    medicineHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    deleteBtn: {
        padding: theme.spacing.sm,
    },
    list: {
        gap: theme.spacing.sm,
    },
    medCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
    },
    iconPlaceholder: {
        width: 50, height: 50,
        borderRadius: 25,
        backgroundColor: theme.colors.background,
        alignItems: 'center',
        justifyContent: 'center',
    },
    medInfo: {
        flex: 1,
    },
    takenBtn: {
        paddingHorizontal: theme.spacing.md,
    },
    calendarView: {
        paddingBottom: theme.spacing.xl,
    },
    calendarTitle: {
        marginBottom: theme.spacing.md,
    },
    calendar: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    calendarDay: {
        width: 40,
        height: 40,
        borderRadius: theme.borderRadius.sm,
        backgroundColor: theme.colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: theme.colors.surface,
        padding: theme.spacing.xl,
        borderTopLeftRadius: theme.borderRadius.lg,
        borderTopRightRadius: theme.borderRadius.lg,
        minHeight: 350,
    },
    input: {
        backgroundColor: theme.colors.background,
        borderRadius: theme.borderRadius.md,
        padding: theme.spacing.md,
        fontSize: 16,
        color: theme.colors.text,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    modalActions: {
        flexDirection: 'row',
        gap: theme.spacing.md,
        marginTop: 24,
    },
});
