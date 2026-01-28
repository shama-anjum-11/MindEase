import React from 'react';
import { View, StyleSheet, Image } from 'react-native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { theme } from '../../constants/theme';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

// We'll define types later in a centralized file or locally for now
type RootStackParamList = {
    Welcome: undefined;
    Signup: undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

export const WelcomeScreen: React.FC<Props> = ({ navigation }) => {
    return (
        <ScreenWrapper style={styles.container}>
            <View style={styles.content}>
                <View style={styles.hero}>
                    {/* Placeholder for illustration */}
                    <Typography variant="header" align="center" style={styles.title}>
                        Let’s Get Started!
                    </Typography>
                    <Typography variant="body" align="center" color={theme.colors.textSecondary}>
                        Your companion for emotional regulation and daily support.
                    </Typography>
                </View>

                <View style={styles.footer}>
                    <Button
                        title="Sign up with Email"
                        onPress={() => navigation.navigate('Signup')}
                    />
                </View>
            </View>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
    },
    content: {
        flex: 1,
        justifyContent: 'space-between',
        paddingVertical: theme.spacing.xl,
    },
    hero: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: theme.spacing.md,
    },
    title: {
        marginBottom: theme.spacing.sm,
    },
    footer: {
        paddingBottom: theme.spacing.xl,
    },
});
