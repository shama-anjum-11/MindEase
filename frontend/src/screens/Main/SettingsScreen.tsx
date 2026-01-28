import React from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { theme } from '../../constants/theme';
import { useApp } from '../../context/AppContext';
import { clearAllData } from '../../utils/storage';

export const SettingsScreen = ({ navigation }: any) => {
    const { user, medicines } = useApp();

    const handleClearData = () => {
        Alert.alert(
            'Clear All Data',
            'Are you sure you want to clear all your data? This will delete your mood history, tasks, and activity tracking. This action cannot be undone.',
            [
                {
                    text: 'Cancel',
                    style: 'cancel'
                },
                {
                    text: 'Clear Data',
                    style: 'destructive',
                    onPress: async () => {
                        await clearAllData();
                        Alert.alert('Success', 'All data has been cleared.');
                    }
                }
            ]
        );
    };

    return (
        <ScreenWrapper>
            <ScrollView contentContainerStyle={styles.container}>
                <Typography variant="header" style={styles.header}>Settings</Typography>

                <View style={styles.section}>
                    <Typography variant="subHeader" style={styles.sectionTitle}>User Profile</Typography>
                    <Card>
                        <DetailRow label="Name" value={user?.name || '-'} />
                        <DetailRow label="Age" value={user?.age || '-'} />
                        <DetailRow label="Gender" value={user?.gender || '-'} />
                        <DetailRow label="Language" value="English (Preferred)" />
                    </Card>
                </View>

                <View style={styles.section}>
                    <Typography variant="subHeader" style={styles.sectionTitle}>Prescription</Typography>
                    <Card>
                        {medicines.length > 0 ? (
                            <>
                                <Typography variant="body" bold style={{ marginBottom: 8 }}>
                                    {medicines.length} Medicine{medicines.length > 1 ? 's' : ''} Configured
                                </Typography>
                                {medicines.slice(0, 3).map(med => (
                                    <View key={med.id} style={styles.medicineRow}>
                                        <Typography variant="body">• {med.name}</Typography>
                                        <Typography variant="caption" color={theme.colors.textSecondary}>
                                            {med.time}
                                        </Typography>
                                    </View>
                                ))}
                                {medicines.length > 3 && (
                                    <Typography variant="caption" color={theme.colors.textSecondary}>
                                        +{medicines.length - 3} more...
                                    </Typography>
                                )}
                            </>
                        ) : (
                            <Typography color={theme.colors.textSecondary}>No medicines configured.</Typography>
                        )}
                        <Button
                            title="Edit Prescription"
                            variant="outline"
                            onPress={() => navigation.navigate('EditPrescription')}
                            style={{ marginTop: theme.spacing.md }}
                        />
                    </Card>
                </View>

                <View style={styles.section}>
                    <Typography variant="subHeader" style={styles.sectionTitle}>Mood Tracking</Typography>
                    <Card>
                        <Typography variant="body" style={{ marginBottom: theme.spacing.sm }}>
                            View your mood history and patterns over time.
                        </Typography>
                        <Button
                            title="View Mood Calendar"
                            variant="outline"
                            onPress={() => navigation.navigate('MoodCalendar')}
                        />
                    </Card>
                </View>

                <View style={styles.section}>
                    <Typography variant="subHeader" style={styles.sectionTitle}>Data & Privacy</Typography>
                    <Card>
                        <Typography variant="body" style={{ marginBottom: theme.spacing.sm }}>
                            All your data is stored locally on your device. Clear all stored data including mood history, tasks, and activity.
                        </Typography>
                        <Button
                            title="Clear All Data"
                            variant="outline"
                            onPress={handleClearData}
                            style={{ backgroundColor: theme.colors.error + '20', borderColor: theme.colors.error }}
                        />
                    </Card>
                </View>

                <View style={styles.section}>
                    <Typography variant="subHeader" style={styles.sectionTitle}>About</Typography>
                    <Card>
                        <Typography variant="body" bold>MindEase v1.0.0</Typography>
                        <Typography variant="caption" style={{ marginTop: 8, lineHeight: 20 }}>
                            MindEase is a supportive companion and does not replace professional care.
                            If you are in crisis, please contact emergency services.
                        </Typography>
                    </Card>
                </View>

            </ScrollView>
        </ScreenWrapper>
    );
};

const DetailRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
    <View style={styles.row}>
        <Typography variant="body" color={theme.colors.textSecondary}>{label}</Typography>
        <Typography variant="body" bold>{value}</Typography>
    </View>
);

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
        marginBottom: theme.spacing.sm,
        color: theme.colors.primary,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: theme.spacing.sm,
    },
    medicineRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: theme.spacing.xs,
    },
});
