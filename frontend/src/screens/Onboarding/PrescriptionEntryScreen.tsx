import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { theme } from '../../constants/theme';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useApp } from '../../context/AppContext';

type RootStackParamList = {
    PrescriptionEntry: undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, 'PrescriptionEntry'>;

export const PrescriptionEntryScreen = ({ navigation }: Props) => {
    const [medName, setMedName] = useState('');
    const [time, setTime] = useState('');
    const [medicines, setMedicines] = useState<{ name: string, time: string }[]>([]);
    const { addMedicine, setUser, user } = useApp();

    const handleAdd = () => {
        if (medName && time) {
            setMedicines([...medicines, { name: medName, time }]);
            setMedName('');
            setTime('');
        }
    };

    const handleFinish = () => {
        // Save all medicines
        medicines.forEach(med => {
            addMedicine(med);
        });

        // Also save text currently in inputs if user forgot to press Add
        if (medName && time) {
            addMedicine({ name: medName, time });
        }

        // Mark onboarding as completed
        setUser({ ...user!, onboardingCompleted: true });
    };

    const handleSkip = () => {
        setUser({ ...user!, onboardingCompleted: true });
    };

    return (
        <ScreenWrapper>
            <View style={styles.container}>
                <View>
                    <Typography variant="header" style={styles.title}>
                        Enter your prescription
                    </Typography>
                    <Typography variant="body" color={theme.colors.textSecondary} style={styles.subtitle}>
                        Add your daily medicines here.
                    </Typography>

                    {/* Input Area */}
                    <Input
                        label="Medicine Name"
                        placeholder="e.g. Vitamin D"
                        value={medName}
                        onChangeText={setMedName}
                    />
                    <Input
                        label="Time (HH:MM)"
                        placeholder="08:00"
                        value={time}
                        onChangeText={setTime}
                    />

                    <Button
                        title="+ Add Another"
                        onPress={handleAdd}
                        variant="secondary"
                        disabled={!medName || !time}
                        style={{ marginTop: 10 }}
                    />

                    {/* Added Medicines List */}
                    {medicines.length > 0 && (
                        <View style={styles.listContainer}>
                            <Typography variant="caption" color={theme.colors.textSecondary} style={{ marginBottom: 8 }}>
                                Added Medicines:
                            </Typography>
                            {medicines.map((med, index) => (
                                <View key={index} style={styles.listItem}>
                                    <Typography variant="body">💊 {med.name}</Typography>
                                    <Typography variant="body" color={theme.colors.primary}>{med.time}</Typography>
                                </View>
                            ))}
                        </View>
                    )}
                </View>

                <View style={styles.footer}>
                    <Button
                        title={medicines.length > 0 ? "Finish Setup" : "Save & Finish"}
                        onPress={handleFinish}
                        disabled={medicines.length === 0 && (!medName || !time)}
                    />
                    <Button
                        title="Skip"
                        variant="secondary"
                        onPress={handleSkip}
                        style={styles.skipBtn}
                    />
                </View>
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
    title: {
        marginBottom: theme.spacing.xs,
    },
    subtitle: {
        marginBottom: theme.spacing.xl,
    },
    listContainer: {
        marginTop: 20,
        padding: 15,
        backgroundColor: theme.colors.surface,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#eee',
    },
    listItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    footer: {
        gap: theme.spacing.sm,
    },
    skipBtn: {
        backgroundColor: 'transparent',
    }
});
