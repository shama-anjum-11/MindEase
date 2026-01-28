import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TextInput, Alert, TouchableOpacity, Modal } from 'react-native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { theme } from '../../constants/theme';
import { useApp } from '../../context/AppContext';
import * as Calendar from 'expo-calendar';

export const EditPrescriptionScreen = ({ navigation }: any) => {
    const { medicines, addMedicine, editMedicine, deleteMedicine, updateMedicineTiming } = useApp();
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingMed, setEditingMed] = useState<{ id: string; name: string; time: string } | null>(null);
    const [formName, setFormName] = useState('');
    const [formTime, setFormTime] = useState('09:00');

    const handleAdd = () => {
        if (!formName.trim()) {
            Alert.alert('Error', 'Please enter a medicine name');
            return;
        }
        addMedicine({ name: formName, time: formTime });
        setFormName('');
        setFormTime('09:00');
        setShowAddForm(false);
        Alert.alert('Success', 'Medicine added successfully!');
    };

    const handleEdit = () => {
        if (!editingMed) return;
        if (!formName.trim()) {
            Alert.alert('Error', 'Please enter a medicine name');
            return;
        }

        const oldMed = medicines.find(m => m.id === editingMed.id);
        const timeChanged = oldMed?.time !== formTime;

        editMedicine(editingMed.id, { name: formName, time: formTime });

        if (timeChanged) {
            // Update calendar event if time changed
            Alert.alert(
                'Calendar Update',
                'Would you like to update the calendar reminder for this medicine?',
                [
                    { text: 'No', style: 'cancel' },
                    {
                        text: 'Yes',
                        onPress: () => updateCalendarEvent(formName, formTime)
                    }
                ]
            );
        }

        setEditingMed(null);
        setFormName('');
        setFormTime('09:00');
        Alert.alert('Success', 'Medicine updated successfully!');
    };

    const updateCalendarEvent = async (medName: string, time: string) => {
        try {
            const { status } = await Calendar.requestCalendarPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission Denied', 'Calendar permission is needed.');
                return;
            }

            const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
            const defaultCalendar = calendars.find(cal => cal.isPrimary) || calendars[0];

            if (!defaultCalendar) {
                Alert.alert('Error', 'No calendar found.');
                return;
            }

            // Parse time
            const [hours, minutes] = time.split(':').map(Number);
            const startDate = new Date();
            startDate.setHours(hours, minutes, 0, 0);
            const endDate = new Date(startDate.getTime() + 15 * 60000);

            await Calendar.createEventAsync(defaultCalendar.id, {
                title: `Take ${medName}`,
                startDate,
                endDate,
                alarms: [{ relativeOffset: 0 }],
                recurrenceRule: {
                    frequency: Calendar.Frequency.DAILY,
                    interval: 1,
                },
            });

            Alert.alert('Success', 'Calendar reminder updated!');
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to update calendar.');
        }
    };

    const handleDelete = (id: string, name: string) => {
        Alert.alert(
            'Delete Medicine',
            `Are you sure you want to delete ${name}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => {
                        deleteMedicine(id);
                        Alert.alert('Deleted', `${name} has been removed.`);
                    }
                }
            ]
        );
    };

    const openEditForm = (med: { id: string; name: string; time: string }) => {
        setEditingMed(med);
        setFormName(med.name);
        setFormTime(med.time);
    };

    return (
        <ScreenWrapper>
            <ScrollView contentContainerStyle={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <Typography style={{ fontSize: 24 }}>←</Typography>
                    </TouchableOpacity>
                    <Typography variant="header">Edit Prescriptions</Typography>
                </View>

                <Button
                    title="+ Add New Medicine"
                    onPress={() => setShowAddForm(true)}
                    variant="primary"
                    style={{ marginBottom: theme.spacing.lg }}
                />

                {medicines.length === 0 ? (
                    <Card>
                        <Typography color={theme.colors.textSecondary} align="center">
                            No medicines added yet. Add your first medicine above.
                        </Typography>
                    </Card>
                ) : (
                    medicines.map(med => (
                        <Card key={med.id} style={styles.medCard}>
                            <View style={styles.medInfo}>
                                <Typography variant="subHeader" bold>{med.name}</Typography>
                                <Typography variant="body" color={theme.colors.textSecondary}>
                                    Time: {med.time}
                                </Typography>
                            </View>
                            <View style={styles.actions}>
                                <Button
                                    title="Edit"
                                    onPress={() => openEditForm(med)}
                                    variant="secondary"
                                    style={styles.actionBtn}
                                />
                                <Button
                                    title="Delete"
                                    onPress={() => handleDelete(med.id, med.name)}
                                    variant="outline"
                                    style={styles.actionBtn}
                                />
                            </View>
                        </Card>
                    ))
                )}
            </ScrollView>

            {/* Add/Edit Medicine Modal */}
            <Modal visible={showAddForm || !!editingMed} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Typography variant="header" style={{ marginBottom: 20 }}>
                            {editingMed ? 'Edit Medicine' : 'Add New Medicine'}
                        </Typography>

                        <Typography variant="body" style={{ marginBottom: 8 }}>Medicine Name</Typography>
                        <TextInput
                            style={styles.input}
                            value={formName}
                            onChangeText={setFormName}
                            placeholder="Enter medicine name"
                            placeholderTextColor={theme.colors.textSecondary}
                        />

                        <Typography variant="body" style={{ marginBottom: 8, marginTop: 16 }}>
                            Time (HH:MM)
                        </Typography>
                        <TextInput
                            style={styles.input}
                            value={formTime}
                            onChangeText={setFormTime}
                            placeholder="09:00"
                            placeholderTextColor={theme.colors.textSecondary}
                        />

                        <View style={styles.modalActions}>
                            <Button
                                title="Cancel"
                                onPress={() => {
                                    setShowAddForm(false);
                                    setEditingMed(null);
                                    setFormName('');
                                    setFormTime('09:00');
                                }}
                                variant="outline"
                                style={{ flex: 1 }}
                            />
                            <Button
                                title={editingMed ? 'Save Changes' : 'Add Medicine'}
                                onPress={editingMed ? handleEdit : handleAdd}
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
        paddingBottom: theme.spacing.xl,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: theme.spacing.lg,
        gap: theme.spacing.md,
    },
    backBtn: {
        padding: theme.spacing.sm,
    },
    medCard: {
        marginBottom: theme.spacing.md,
        padding: theme.spacing.md,
    },
    medInfo: {
        marginBottom: theme.spacing.md,
    },
    actions: {
        flexDirection: 'row',
        gap: theme.spacing.sm,
    },
    actionBtn: {
        flex: 1,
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
