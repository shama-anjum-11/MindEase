import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { theme } from '../../constants/theme';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

type RootStackParamList = {
    Signup: undefined;
    Name: undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, 'Signup'>;

export const SignupScreen: React.FC<Props> = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSignup = () => {
        // Mock signup logic
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            navigation.navigate('Name');
        }, 1000);
    };

    return (
        <ScreenWrapper>
            <View style={styles.container}>
                <View>
                    <Typography variant="header" style={styles.title}>
                        Create Account
                    </Typography>
                    <Typography variant="body" color={theme.colors.textSecondary} style={styles.subtitle}>
                        Sign up to start your journey
                    </Typography>

                    <Input
                        label="Email"
                        placeholder="Enter your email"
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        keyboardType="email-address"
                    />
                    <Input
                        label="Password"
                        placeholder="Enter your password"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />
                </View>

                <Button
                    title="Sign Up"
                    onPress={handleSignup}
                    disabled={!email || !password}
                    loading={loading}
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
        marginBottom: theme.spacing.xs,
    },
    subtitle: {
        marginBottom: theme.spacing.xl,
    },
});
