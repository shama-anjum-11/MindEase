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
    Age: undefined;
    PrescriptionEntry: undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, 'Age'>;

export const AgeScreen: React.FC<Props> = ({ navigation }) => {
    const [age, setAge] = useState('');
    const { setUser, user } = useApp();

    const handleContinue = () => {
        setUser({ ...user!, age });
        navigation.navigate('PrescriptionEntry');
    };

    return (
        <ScreenWrapper>
            <View style={styles.container}>
                <View>
                    <Typography variant="header" style={styles.title}>
                        How old are you?
                    </Typography>
                    <Input
                        placeholder="Age"
                        value={age}
                        onChangeText={setAge}
                        keyboardType="number-pad"
                        maxLength={3}
                        autoFocus
                    />
                </View>

                <Button
                    title="Continue"
                    onPress={handleContinue}
                    disabled={!age}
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
    title: {
        marginBottom: theme.spacing.xl,
    },
});
