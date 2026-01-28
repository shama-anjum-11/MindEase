import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { theme } from '../../constants/theme';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useApp } from '../../context/AppContext';

type RootStackParamList = {
    Gender: undefined;
    Age: undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, 'Gender'>;

export const GenderScreen: React.FC<Props> = ({ navigation }) => {
    const [selectedGender, setSelectedGender] = useState<string | null>(null);
    const { setUser, user } = useApp();

    const handleContinue = () => {
        setUser({ ...user!, gender: selectedGender! });
        navigation.navigate('Age');
    };

    const options = ['Male', 'Female', 'Prefer not to say'];

    return (
        <ScreenWrapper>
            <View style={styles.container}>
                <Typography variant="header" style={styles.title}>
                    What is your gender?
                </Typography>

                <View style={styles.options}>
                    {options.map((option) => (
                        <Button
                            key={option}
                            title={option}
                            onPress={() => setSelectedGender(option)}
                            variant={selectedGender === option ? 'primary' : 'outline'}
                            style={styles.optionButton}
                        />
                    ))}
                </View>

                <View style={styles.footer}>
                    <Button
                        title="Continue"
                        onPress={handleContinue}
                        disabled={!selectedGender}
                    />
                </View>
            </View>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingVertical: theme.spacing.xl,
    },
    title: {
        marginBottom: theme.spacing.xl,
    },
    options: {
        gap: theme.spacing.md,
        flex: 1,
    },
    optionButton: {
        width: '100%',
    },
    footer: {
        justifyContent: 'flex-end',
    },
});
