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
    Name: undefined;
    Gender: undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, 'Name'>;

export const NameScreen: React.FC<Props> = ({ navigation }) => {
    const [name, setName] = useState('');
    const { setUser, user } = useApp();

    const handleContinue = () => {
        // Ideally update context, but might wait until full flow is done or update incrementally
        // For now, we just pass/update local state or update partial user context
        setUser({ ...user!, name });
        navigation.navigate('Gender');
    };

    return (
        <ScreenWrapper>
            <View style={styles.container}>
                <View>
                    <Typography variant="header" style={styles.title}>
                        What should we call you?
                    </Typography>
                    <Input
                        placeholder="Your name"
                        value={name}
                        onChangeText={setName}
                        autoFocus
                    />
                </View>

                <Button
                    title="Continue"
                    onPress={handleContinue}
                    disabled={!name.trim()}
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
